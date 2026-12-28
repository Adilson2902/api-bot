# Sessões de conversa com Watson

**Next.js · React · IBM Watson**

O exemplo separa a abertura de sessão e o envio de perguntas em duas rotas do Next.js. O navegador interage com essas rotas a partir da página inicial.

## Por onde começar

- [pages/index.js](./pages/index.js)
- [pages/api/session.js](./pages/api/session.js)
- [pages/api/question.js](./pages/api/question.js)

## Execução local

Use Node.js 22 ou superior e npm. O servidor e o planejador de testes funcionam sem credenciais. Para habilitar conversas, preencha estas variáveis de servidor em `.env.local`, sem o prefixo `NEXT_PUBLIC_`. Reinicie o processo após editar.

| Variável | Valor de teste |
| --- | --- |
| `WATSON_API_KEY` | Chave da instância de teste |
| `WATSON_ASSISTANT_ID` | Identificador do assistente |
| `WATSON_SERVICE_URL` | Endereço HTTPS do serviço |

Com uma instalação limpa, execute

```bash
npm ci
npm run dev
```

## Como conferir

Execute `npm run check` para compilar em modo de produção e testar a página e as duas APIs em uma porta local temporária. Depois do build, `npm test` repete apenas os testes. A suíte deixa as credenciais vazias e confere os retornos 405, 415 e 503.

Em “Planejar testes do assistente”, varie as intenções e conte as respostas sem enviar mensagens ao servidor. O tempo estimado e os acertos mínimos consideram o plano completo.

### Conversa real

Antes de enviar perguntas, revise a configuração de um assistente de teste do Watson no servidor. Mantenha credenciais fora do cliente e do controle de versão. Acompanhe a criação da sessão na aba Rede e use uma pergunta fictícia.
