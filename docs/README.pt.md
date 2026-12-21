<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <b>🇧🇷 Português</b> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">Encontre as pessoas que já estão pedindo o que você construiu.</h1>

<p align="center">
  <strong>Distribuição para desenvolvedores, direto do terminal.</strong><br>
  O Getuser encontra perguntas relevantes, redige respostas para sua revisão e mostra quais conversas levam ao uso do produto.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">Site</a> · <a href="#início-rápido">Documentação</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#a-primeira-conversa">Demo</a> · <a href="channels/README.md">Canais</a> · <a href="#comandos">Comandos</a> · <a href="#medir-a-ativação">Medição</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Última versão npm" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#início-rápido"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="Status de CI" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="Licença MIT" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="Issues do GitHub" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="SDK web para medir ativação" src="https://img.shields.io/badge/Web_SDK-Medir_ativacao-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="Buscar getuser-cli no YouTube" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Compartilhar Getuser no Reddit" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Buscar Getuser no Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · Execute dentro do seu projeto. [Repositório privado? Leia isto primeiro.](#início-rápido)

Entre uma vez para explorar a demanda. Sem conta de publicação, SDK de rastreamento ou orçamento de anúncios para começar.

## Distribution as Code

**Entregue uma funcionalidade e o experimento para encontrar seus primeiros usuários no mesmo pull request.**

O Getuser cria `getuser.yaml` no seu projeto. Guarde seu ID gerado e as configurações do SDK. Revise as regras como código:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # Revisar primeiro
  budget:
    monthly: 0        # EUR 0
  test: true          # Comparar canais
```

Com `test: true`, você compara canais elegíveis mantendo a revisão manual e um **orçamento de €0**. Com o [rastreamento de ativação](#medir-a-ativação), você responde a uma pergunta melhor que "Qual post teve mais curtidas?" **Qual trouxe pessoas que usaram a funcionalidade?**

| Onde você está | Comece por | Um resultado útil |
| --- | --- | --- |
| Validando uma ideia | `getuser discover` | As palavras que as pessoas usam para descrever o problema. |
| Lançando um projeto open source | `getuser inbox` | Uma pergunta específica que você pode responder, com rascunho para revisar. |
| Rodando um SaaS | `getuser learn` | Evidência sobre quais fontes levam à ativação, com a [medição](#medir-a-ativação) em vigor. |

<details>
<summary><strong>Como validar, sincronizar e mudar suas regras</strong></summary>

Confira o arquivo com `getuser validate` e `git diff -- getuser.yaml`.

| Configuração | O que muda |
| --- | --- |
| `distribution.approval` | Revisão é o padrão. `auto` pode publicar ações gratuitas elegíveis sem outra confirmação. |
| `distribution.budget.monthly` | O teto de gasto em EUR. Aumentá-lo não financia sua carteira. |
| `distribution.test` | `true` solicita uma comparação. Destinos reais dependem das capacidades dos canais e do acesso. |
| `distribution.history` | Dá contexto sobre posts anteriores. Uma URL não autoriza uma conta. |
| `users.known` | Registra papéis e problemas confirmados. Omita dados pessoais. |

Mantenha as chaves privadas fora do Git. Gerencie as conexões no console.

</details>

## A primeira conversa

Você acabou de entregar **"sincronização bidirecional de calendários"**. Poderia passar a noite escrevendo um post de lançamento. Ou encontrar esta pergunta:

> Meus clientes me reservam no mesmo horário. Como bloquear tempo nos dois calendários sem que nenhum cliente veja para quem mais eu trabalho?

O freelancer não está procurando *sincronização bidirecional*. Está tentando proteger uma relação com um cliente.

`getuser inbox`

> Try sharing availability only. Create an event called “Private test” and check the second calendar as a guest. Can you see the title or the meeting link, or just “Busy”?

O rascunho nem precisa de link. Leia o tópico original, confira as regras da comunidade e garanta que o conselho vale para aqueles calendários. Se mencionar sua ferramenta, diga que você a construiu.

Agora imagine a réplica: *"Ele também esconde o link da reunião quando alguém reagenda?"*

Isso é um teste de regressão, uma linha para sua documentação e um motivo para voltar àquela pessoa quando entregar. Depois de verificar o comportamento, pode até mudar a primeira frase da sua página:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**Uma conversa acabou de te dar um caso de teste, um argumento melhor e alguém para acompanhar.**

## Início rápido

### 1. Verifique o que o Getuser entendeu

`getuser --url https://example.com`

Rode `getuser` e entre pelo navegador. O Getuser lê os metadados locais do projeto, vincula a pasta via `getuser.yaml` e mostra sua compreensão do produto.

Na pergunta do perfil, **`y` confirma, `e` pausa para correções, Enter para**. Rode `getuser` de novo para continuar. Você pode pular a conexão de canais por enquanto.

```sh
getuser product       # Capacidades, limitações e afirmações não verificadas
getuser discover      # Último scan e sinais recentes
getuser inbox --unread
```

Para nossa ferramenta de calendário, a distinção chave é se ela copia detalhes da reunião ou só marca o tempo como ocupado. Verifique isso antes de confiar num rascunho.

### 2. Dê a ele o tempo que você realmente tem

Abra o resumo diário com `getuser`.

### 3. Decida o que merece resposta

```sh
getuser inbox
getuser inbox --json
```

Confira o destino, a conta e o conteúdo na caixa de entrada interativa. Aprovação não comprova entrega.

## Medir a ativação

Para a ferramenta de calendário, a primeira vitória é **um bloco ocupado sincronizado sem revelar detalhes privados**. Uma reação num post não diz se isso aconteceu. O [SDK web do Getuser](https://github.com/polymerix-labs/getuser-web#readme) permite registrar esse momento.

```sh
getuser sdk       # Imprime a configuração do projeto e verifica eventos
getuser learn         # Separa achados medidos de hipóteses
getuser learn --json  # Inclui atribuição por fonte
```

| Pergunta | Onde olhar | O que fazer com a resposta |
| --- | --- | --- |
| Alguém usou a funcionalidade? | `getuser sdk` → `getuser learn` | Confira se eventos estão chegando antes de interpretar a falta de ativações. |
| O que trava a adoção? | `getuser inbox` → `getuser learn` | Procure objeções repetidas. Uma pergunta é uma pista, não uma tendência. |

<details>
<summary><strong>Conectar um app web ao resultado que importa</strong></summary>

Instale o [SDK de navegador](https://www.npmjs.com/package/getuser-web) no seu app web. `getuser sdk` não edita seu código.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// Inicialize só depois de obter o consentimento necessário.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Seu app emite isso só quando o bloco ocupado é confirmado.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

Rastrear um evento e contá-lo como ativação são etapas separadas. Neste exemplo, a definição de ativação do projeto é `{"kind":"action","name":"private_conflict_blocked"}` via `PUT /v1/projects/{project_id}/activation`.

Mantenha nomes de clientes, links de reuniões e detalhes de eventos fora do analytics. Revise URLs e erros também. Não use token de login em código de navegador.

Links marcados podem conectar uso a uma ação específica. Uma resposta útil sem link ainda pode gerar feedback, mas não conte um cadastro posterior como resultado dela sem evidência.

</details>

### Feche o ciclo quando entregar

```sh
getuser product --changes
getuser inbox
```

## Comandos

```sh
getuser
getuser discover
getuser inbox
getuser learn
getuser product
getuser progress
getuser sdk
getuser validate
getuser notifications
getuser share
getuser logout
```

<details>
<summary><strong>Encontrar demanda e verificar a evidência</strong></summary>

| Comando | Para |
| --- | --- |
| `getuser discover --live` | Ver sinais chegando. Um scan quieto só descreve as fontes verificadas. |
| `getuser inbox --channel reddit` | Focar nas conversas de um canal. |
| `getuser learn` | Quem precisa do produto, por que alguns não adotam, o que levou ao uso e o que testar. |

</details>

<details>
<summary><strong>Criar um hábito, receber digest, compartilhar progresso</strong></summary>

`getuser progress` mostra um calendário de dez semanas e explica o Distribution Score de 28 dias. Resultados são reportados à parte. Um score maior fala do trabalho feito, não de clientes ganhos.

```sh
getuser notifications                         # Preferências e último digest
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # Desativar digests
```

Para compartilhar, ative primeiro o espaço público do projeto no console. `getuser share` imprime a página de progresso, o cartão social e os links de badges para o README. A visibilidade é configurável: `getuser share --on calendar --off score,outcomes` torna o calendário público mantendo score e resultados ocultos.

</details>

<details>
<summary><strong>Entender os custos antes do alcance pago</strong></summary>

**Os placements pagos são atualmente um sandbox**, não uma oferta de inventário real nem alcance garantido. Um placement real exige um parceiro contratado e aprovação separada de um valor máximo. Uma reserva bloqueia fundos; um rascunho não é prova de entrega. Uma ordem incerta precisa de reconciliação antes de nova tentativa.

</details>

<details>
<summary><strong>Explorar recomendações opt-in entre produtos</strong></summary>

Matches são propostas. Qualquer lado pode recusar ou suspender uma recomendação. Placements patrocinados são rotulados, e a atribuição usa chaves de referência opacas em vez de passar identidades de usuários entre produtos.

</details>

<details>
<summary><strong>Usar a CLI em scripts ou num projeto existente</strong></summary>

```sh
getuser validate              # Verificação local; config inválida sai com 2
getuser --json
getuser inbox --json
```

Nos comandos suportados, `--json` escreve dados no stdout. **Não** é um dry run. Para `getuser validate --json`, verifique o array `errors` retornado. Use `NO_COLOR=1` para logs simples.

</details>

## Ajuda

| O que você vê | O que tentar |
| --- | --- |
| `getuser` só oferece `serve` e `migrate` | Seu shell achou o servidor Python. Rode `npx getuser-cli@latest --help` ou desative o ambiente Python. |
| Sem remote do Git | `getuser --url https://example.com` com a URL pública do seu projeto. |
| `Could not reach Getuser` | Ajuda e validação funcionam local. Login, descoberta e relatórios exigem o serviço. `GETUSER_API` aponta para `https://api.getuser.io` por padrão; use só um endpoint em quem confia seu token. |

## Experimente na funcionalidade que você acabou de entregar

Escolha uma pergunta que sua funcionalidade responde. Rode `getuser` no projeto, depois `getuser discover`. Se as palavras que as pessoas usam forem melhores que as do seu README, comece por aí.

[Pegar a CLI](https://www.npmjs.com/package/getuser-cli) · [Guias de canais](channels/README.md) · [SDK web](https://github.com/polymerix-labs/getuser-web#readme) · [Contribuir](../CONTRIBUTING.md) · [Reportar um issue](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
