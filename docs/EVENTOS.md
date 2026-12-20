# Eventos — configuração no Firebase

O código dos eventos já está pronto. Para funcionar em produção faltam **dois ajustes no Firebase**:
as regras do Firestore e a extensão que envia o e-mail de confirmação.

## 1. Regras do Firestore

O arquivo **`firestore.rules`** (na raiz do projeto) tem as regras completas da loja:
catálogo, configurações, equipe, eventos e e-mail.

1. Abra o Console do Firebase › **Firestore Database › Regras**.
2. Apague o que estiver lá, cole o conteúdo inteiro de `firestore.rules` e clique em **Publicar**.

Os erros "Missing or insufficient permissions" somem depois disso.

**Quem é admin:** a conta precisa ter o documento `users/{uid}` com `user: "admin"`.
As contas criadas pelo antigo cadastro já têm esse documento. Novas contas da equipe
são criadas no painel em **Configurações › Equipe**.

## 2. E-mail de confirmação (HostGator + Brevo, sem custo)

Sem extensões nem plano pago do Firebase. Depois da inscrição, o site chama o arquivo
`public/api/evento-email.php`, que vai junto no deploy para a HostGator. Ele confere a
inscrição no Firebase, monta o e-mail e envia pela **API da Brevo** (grátis até 300 e-mails/dia).
Cada inscrição recebe no máximo um e-mail.

### 2.1 Na Brevo (app.brevo.com)

1. **Remetente:** *Configurações › Remetentes, domínios e IPs dedicados*.
   - Melhor: autentique o domínio `nfitwear.com.br` (DKIM/DMARC no DNS) para não cair no spam.
   - Rápido: cadastre só o e-mail remetente (ex. `eventos@nfitwear.com.br`) e confirme.
2. **Chave de API:** *Configurações › SMTP e API › aba Chaves de API › Gerar nova chave*.
   Copie a chave (começa com `xkeysib-`). Ela só aparece uma vez.

### 2.2 No Firebase

*Configurações do projeto (engrenagem) › Contas de serviço › Gerar nova chave privada*.
Baixa um arquivo `.json`: é a "senha" que deixa a HostGator ler as inscrições. Guarde com cuidado.

### 2.3 Na HostGator (cPanel › Gerenciador de Arquivos)

Os dois arquivos abaixo ficam na **pasta principal da sua conta, fora da `public_html`**
(a pasta que *contém* a `public_html`, ex. `/home/SEU_USUARIO/`). Assim ninguém acessa pelo navegador.

1. Envie o `.json` do Firebase e renomeie para `firebase-conta-servico.json`.
2. Crie o arquivo `nfitwear-config.php` copiando o conteúdo de `docs/nfitwear-config.example.php`
   e preencha a chave da Brevo e o remetente confirmado.

```
/home/SEU_USUARIO/
├── nfitwear-config.php          ← chaves (fora do site)
├── firebase-conta-servico.json  ← conta de serviço (fora do site)
└── public_html/
    └── api/evento-email.php     ← vem no deploy
```

### 2.4 Testar

Faça uma inscrição com seu e-mail. No Firestore, o documento em `mail` (com o nº da inscrição)
ganha o campo `delivery.state`: `SUCCESS` = enviado; `ERROR` mostra o motivo em `delivery.error`.

O site chama sempre `https://nfitwear.com.br/api/evento-email.php`, inclusive em testes locais,
então o e-mail só funciona depois que esta versão estiver publicada na HostGator.

Nunca coloque o `nfitwear-config.php` nem o `.json` do Firebase no GitHub.
