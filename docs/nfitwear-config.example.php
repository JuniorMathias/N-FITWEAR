<?php
/**
 * Copie este arquivo para FORA da public_html, com o nome nfitwear-config.php
 * Exemplo: /home/SEU_USUARIO/nfitwear-config.php  (mesma pasta onde fica a public_html)
 *
 * NUNCA coloque este arquivo nem a chave do Firebase no GitHub ou dentro da public_html.
 */
return [
    // Brevo › Configurações › SMTP e API › aba "Chaves de API" › Gerar nova chave
    'brevo_api_key' => 'xkeysib-COLE_AQUI_SUA_CHAVE',

    // Remetente confirmado na Brevo (Remetentes, domínios e IPs dedicados)
    'sender_email' => 'eventos@nfitwear.com.br',
    'sender_name' => 'N·Fitwear',

    // Opcional: para onde vão as respostas do cliente
    'reply_to' => '',

    // Firebase › Configurações do projeto › Contas de serviço › Gerar nova chave privada
    // Envie o .json pelo Gerenciador de Arquivos do cPanel para FORA da public_html
    'service_account' => __DIR__ . '/firebase-conta-servico.json',
];
