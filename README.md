# Sessões de conversa com Watson

**Next.js · React · IBM Watson**

O exemplo separa a abertura de sessão e o envio de perguntas em duas rotas do Next.js. O navegador interage com essas rotas a partir da página inicial.

## Por onde começar

- [pages/index.js](./pages/index.js)
- [pages/api/session.js](./pages/api/session.js)
- [pages/api/question.js](./pages/api/question.js)

## Execução local

```bash
npm install
npm run dev
```

## Como conferir

Antes de enviar perguntas, revise a configuração de um assistente de teste do Watson no servidor. Mantenha credenciais fora do cliente e do controle de versão. Acompanhe a criação da sessão na aba Rede e use uma pergunta fictícia.
