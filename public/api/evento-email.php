<?php
/**
 * N·Fitwear — envio do e-mail de confirmação de inscrição em evento.
 *
 * Roda na própria HostGator (vai junto no deploy, em /api/evento-email.php).
 * O site chama este arquivo logo depois da inscrição, passando só o nº de inscrição.
 * Aqui conferimos no Firebase que a inscrição existe, montamos o e-mail e enviamos
 * pela Brevo (plano gratuito: 300 e-mails/dia). Cada inscrição recebe no máximo 1 e-mail.
 *
 * As chaves ficam no arquivo nfitwear-config.php, FORA da public_html
 * (veja docs/EVENTOS.md). Nada de segredo neste arquivo.
 */

declare(strict_types=1);

// ------------------------------------------------------------------ CORS
$allowedOrigins = [
    'https://nfitwear.com.br',
    'https://www.nfitwear.com.br',
    'http://localhost:5173',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, ['error' => 'Use POST']);
}

// ------------------------------------------------------------------ Config
$configFile = dirname(__DIR__, 2) . '/nfitwear-config.php';
if (!is_file($configFile)) {
    reply(500, ['error' => 'Arquivo nfitwear-config.php não encontrado fora da public_html']);
}
/** @var array{brevo_api_key:string,sender_email:string,sender_name:string,service_account:string,reply_to?:string} $config */
$config = require $configFile;

$serviceAccountFile = $config['service_account'];
if (!is_file($serviceAccountFile)) {
    reply(500, ['error' => 'Arquivo da conta de serviço do Firebase não encontrado']);
}
$sa = json_decode((string) file_get_contents($serviceAccountFile), true);
$projectId = $sa['project_id'] ?? '';

// ------------------------------------------------------------------ Entrada
$input = json_decode((string) file_get_contents('php://input'), true) ?: [];
$code = strtoupper(trim((string) ($input['code'] ?? '')));
if (!preg_match('/^NF-[A-Z0-9]{5}$/', $code)) {
    reply(400, ['error' => 'Código inválido']);
}

// ------------------------------------------------------------------ Google / Firestore
function http(string $method, string $url, array $headers = [], ?string $body = null): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 20,
    ]);
    if ($body !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    }
    $response = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return [$status, $response === false ? '' : (string) $response];
}

function b64url(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function googleToken(array $sa): string
{
    $now = time();
    $header = b64url(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
    $claims = b64url(json_encode([
        'iss' => $sa['client_email'],
        'scope' => 'https://www.googleapis.com/auth/datastore',
        'aud' => 'https://oauth2.googleapis.com/token',
        'iat' => $now,
        'exp' => $now + 3600,
    ]));
    $signature = '';
    if (!openssl_sign("$header.$claims", $signature, $sa['private_key'], 'sha256WithRSAEncryption')) {
        reply(500, ['error' => 'Falha ao assinar o token do Google']);
    }
    [$status, $body] = http('POST', 'https://oauth2.googleapis.com/token',
        ['Content-Type: application/x-www-form-urlencoded'],
        http_build_query([
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => "$header.$claims." . b64url($signature),
        ]));
    $json = json_decode($body, true);
    if ($status !== 200 || empty($json['access_token'])) {
        reply(500, ['error' => 'Falha ao autenticar no Firebase']);
    }
    return $json['access_token'];
}

/** Converte o formato da API REST do Firestore em array PHP comum */
function fsValue(array $v)
{
    if (array_key_exists('stringValue', $v)) return $v['stringValue'];
    if (array_key_exists('integerValue', $v)) return (int) $v['integerValue'];
    if (array_key_exists('doubleValue', $v)) return (float) $v['doubleValue'];
    if (array_key_exists('booleanValue', $v)) return (bool) $v['booleanValue'];
    if (array_key_exists('timestampValue', $v)) return $v['timestampValue'];
    if (array_key_exists('mapValue', $v)) return fsFields($v['mapValue']['fields'] ?? []);
    if (array_key_exists('arrayValue', $v)) return array_map('fsValue', $v['arrayValue']['values'] ?? []);
    return null;
}

function fsFields(array $fields): array
{
    $out = [];
    foreach ($fields as $k => $v) {
        $out[$k] = fsValue($v);
    }
    return $out;
}

$token = googleToken($sa);
$base = "https://firestore.googleapis.com/v1/projects/$projectId/databases/(default)/documents";
$auth = ["Authorization: Bearer $token", 'Content-Type: application/json'];

function fsGet(string $base, array $auth, string $path): ?array
{
    [$status, $body] = http('GET', "$base/$path", $auth);
    if ($status === 404) return null;
    if ($status !== 200) reply(502, ['error' => 'Falha ao ler o Firebase']);
    return fsFields(json_decode($body, true)['fields'] ?? []);
}

$mail = fsGet($base, $auth, 'mail/' . rawurlencode($code));
if (!$mail) {
    reply(404, ['error' => 'Inscrição não encontrada']);
}
if (($mail['delivery']['state'] ?? '') === 'SUCCESS') {
    reply(200, ['status' => 'already-sent']);
}

$eventId = (string) ($mail['eventId'] ?? '');
if (!preg_match('/^[A-Za-z0-9]{1,64}$/', $eventId)) {
    reply(400, ['error' => 'Evento inválido']);
}
$registration = fsGet($base, $auth, "events/$eventId/registrations/" . rawurlencode($code));
if (!$registration || strcasecmp((string) $registration['email'], (string) $mail['to']) !== 0) {
    reply(404, ['error' => 'Inscrição não confere']);
}

// ------------------------------------------------------------------ Monta o e-mail
$d = $mail['template']['data'] ?? [];
$e = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
// Só links https (evita conteúdo estranho no e-mail)
$url = fn($s) => preg_match('#^https://#i', (string) $s) ? $e($s) : '';

$name = (string) $registration['name'];
$firstName = explode(' ', trim($name))[0] ?? $name;

$productsHtml = '';
foreach (array_slice($d['products'] ?? [], 0, 2) as $p) {
    $img = $url($p['imageUrl'] ?? '');
    $old = !empty($p['oldPrice']) ? '<s style="color:#999">' . $e($p['oldPrice']) . '</s>&nbsp; ' : '';
    $productsHtml .= '<td width="50%" valign="top" style="padding:0 8px"><a href="' . $url($d['siteUrl'] ?? '') . '" style="color:#0c0c0c;text-decoration:none">'
        . ($img ? '<img src="' . $img . '" alt="' . $e($p['name'] ?? '') . '" width="250" style="width:100%;height:auto;border-radius:8px;display:block">' : '')
        . '<p style="margin:10px 0 2px;font-size:12px;letter-spacing:2px;text-transform:uppercase">' . $e($p['name'] ?? '') . '</p>'
        . '<p style="margin:0;font-size:13px">' . $old . $e($p['price'] ?? '') . '</p></a></td>';
}

$mapButton = $url($d['mapUrl'] ?? '')
    ? '&nbsp; <a href="' . $url($d['mapUrl']) . '" style="display:inline-block;border:1px solid #0c0c0c;color:#0c0c0c;text-decoration:none;padding:14px 24px;font-size:12px;font-weight:bold;letter-spacing:3px;text-transform:uppercase">Ver no mapa</a>'
    : '';
$image = $url($d['imageUrl'] ?? '')
    ? '<tr><td><img src="' . $url($d['imageUrl']) . '" alt="" width="600" style="width:100%;max-width:600px;height:auto;display:block"></td></tr>'
    : '';
$extra = !empty($d['emailMessage'])
    ? '<p style="margin:0 0 26px;padding:16px 18px;background:#F2EFE9;font-size:14px;line-height:1.6">' . nl2br($e($d['emailMessage'])) . '</p>'
    : '';
$place = $e($d['place'] ?? '') . (!empty($d['addressText']) ? ' · ' . $e($d['addressText']) : '');
$products = $productsHtml ? '
  <tr><td style="padding:40px 36px 8px">
    <p style="margin:0 0 6px;text-align:center;font-family:Georgia,serif;font-style:italic;font-size:24px">Escolha seu look para o evento</p>
    <p style="margin:0 0 22px;text-align:center;font-size:13px;color:#5E5A54">Os mais vendidos da N·Fitwear</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' . $productsHtml . '</tr></table>
    <p style="margin:26px 0 36px;text-align:center"><a href="' . $url($d['siteUrl'] ?? '') . '" style="color:#0c0c0c;font-size:12px;font-weight:bold;letter-spacing:3px;text-transform:uppercase">Ver loja</a></p>
  </td></tr>' : '';

$html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#E9E5DD;font-family:Helvetica,Arial,sans-serif;color:#0c0c0c">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E9E5DD;padding:32px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#ffffff">
  <tr><td style="background:#F2EFE9;padding:24px;text-align:center;border-bottom:1px solid #D1C9BC"><img src="' . $url($d['logoUrl'] ?? '') . '" alt="N·Fitwear" height="28" style="height:28px"></td></tr>
  ' . $image . '
  <tr><td style="padding:40px 44px 8px">
    <p style="margin:0 0 12px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#5E5A54">Inscrição confirmada</p>
    <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:34px;line-height:1.15">Sua vaga está garantida, <em>' . $e($firstName) . '!</em></h1>
    <p style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#5E5A54">Obrigada por se inscrever no <strong style="color:#0c0c0c">' . $e($d['eventTitle'] ?? '') . '</strong>. Guarde este e-mail: o número abaixo será pedido na entrada.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border:1px dashed #D1C9BC;border-radius:12px;padding:22px;text-align:center;background:#F2EFE9">
      <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#5E5A54">Nº de inscrição</p>
      <p style="margin:6px 0 0;font-family:Courier New,monospace;font-size:30px;font-weight:700;letter-spacing:3px">' . $e($code) . '</p>
    </td></tr></table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0;font-size:14px">
      <tr><td style="padding:12px 0;border-bottom:1px solid #eee;color:#5E5A54;width:90px">Data</td><td style="padding:12px 0;border-bottom:1px solid #eee;font-weight:bold">' . $e($d['dateText'] ?? '') . '</td></tr>
      <tr><td style="padding:12px 0;border-bottom:1px solid #eee;color:#5E5A54">Horário</td><td style="padding:12px 0;border-bottom:1px solid #eee;font-weight:bold">' . $e($d['timeText'] ?? '') . '</td></tr>
      <tr><td style="padding:12px 0;border-bottom:1px solid #eee;color:#5E5A54">Local</td><td style="padding:12px 0;border-bottom:1px solid #eee;font-weight:bold">' . $place . '</td></tr>
    </table>
    ' . $extra . '
    <p style="margin:0;text-align:center">
      <a href="' . $url($d['calendarUrl'] ?? '') . '" style="display:inline-block;background:#0c0c0c;color:#ffffff;text-decoration:none;padding:15px 26px;font-size:12px;font-weight:bold;letter-spacing:3px;text-transform:uppercase">Adicionar à agenda</a>
      ' . $mapButton . '
    </p>
  </td></tr>
  ' . $products . '
  <tr><td style="background:#F2EFE9;padding:24px 44px;text-align:center;font-size:12px;color:#5E5A54;line-height:1.7">Dúvidas? Fale com a gente no WhatsApp (85) 98510-4972<br>@nfitwear_ · nfitwear.com.br</td></tr>
</table></td></tr></table></body></html>';

// ------------------------------------------------------------------ Envia pela Brevo
$payload = [
    'sender' => ['name' => $config['sender_name'], 'email' => $config['sender_email']],
    'to' => [['email' => (string) $mail['to'], 'name' => $name]],
    'subject' => 'Inscrição confirmada: ' . ($d['eventTitle'] ?? 'Evento N·Fitwear') . ' · ' . $code,
    'htmlContent' => $html,
];
if (!empty($config['reply_to'])) {
    $payload['replyTo'] = ['email' => $config['reply_to']];
}
[$status, $body] = http('POST', 'https://api.brevo.com/v3/smtp/email', [
    'api-key: ' . $config['brevo_api_key'],
    'Content-Type: application/json',
    'Accept: application/json',
], json_encode($payload, JSON_UNESCAPED_UNICODE));

$ok = $status >= 200 && $status < 300;

// ------------------------------------------------------------------ Marca no Firebase (evita reenvio)
$delivery = ['mapValue' => ['fields' => [
    'state' => ['stringValue' => $ok ? 'SUCCESS' : 'ERROR'],
    'provider' => ['stringValue' => 'brevo'],
    'at' => ['timestampValue' => gmdate('Y-m-d\TH:i:s\Z')],
    'error' => $ok ? ['nullValue' => null] : ['stringValue' => mb_substr($body, 0, 500)],
]]];
http('PATCH', "$base/mail/" . rawurlencode($code) . '?updateMask.fieldPaths=delivery', $auth,
    json_encode(['fields' => ['delivery' => $delivery]]));

if (!$ok) {
    reply(502, ['error' => 'A Brevo recusou o envio', 'detail' => json_decode($body, true)]);
}
reply(200, ['status' => 'sent']);
