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
| Lançando um projeto open source | `getuser threads` | Uma pergunta específica que você pode responder, com rascunho para revisar. |
| Rodando um SaaS | `getuser insights` | Evidência sobre quais fontes levam à ativação, com a [medição](#medir-a-ativação) em vigor. |
| Dividindo tempo entre projetos | `getuser portfolio` | Uma comparação que mostra sobre quantos dados cada recomendação se apoia. |

<details>
<summary><strong>Como validar, sincronizar e mudar suas regras</strong></summary>

Rode `getuser validate` localmente e revise `git diff -- getuser.yaml`. A validação verifica o arquivo, não as permissões das contas. Um push de Git sozinho não sincroniza nada. Ao registrar uma versão entregue, `getuser release <version>` envia a configuração sem o bloco `sdk`, junto com o remote do Git.

| Configuração | O que muda |
| --- | --- |
| `distribution.approval` | Revisão é o padrão. `auto` pode publicar ações gratuitas elegíveis sem outra confirmação. |
| `distribution.budget.monthly` | O teto de gasto em EUR. Aumentá-lo não financia sua carteira. |
| `distribution.test` | `true` solicita uma comparação. Destinos reais dependem das capacidades dos canais e do acesso. |
| `distribution.schedule.at` | Solicita um horário de publicação em ISO 8601. Confira o run com `getuser live`. |
| `distribution.history` | Dá contexto sobre posts anteriores. Uma URL não autoriza uma conta. |
| `users.known` | Registra papéis e problemas confirmados. Omita dados pessoais. |

Mantenha tokens de login e chaves de provedores fora do Git. Use `getuser connect <provider>` para acesso aos canais. O token do SDK é uma chave de eventos publicável, não seu login.

</details>

## A primeira conversa

Você acabou de entregar **"sincronização bidirecional de calendários"**. Poderia passar a noite escrevendo um post de lançamento. Ou encontrar esta pergunta:

> Meus clientes me reservam no mesmo horário. Como bloquear tempo nos dois calendários sem que nenhum cliente veja para quem mais eu trabalho?

O freelancer não está procurando *sincronização bidirecional*. Está tentando proteger uma relação com um cliente.

Assim é a CLI com um tópico e um rascunho fictícios, encurtados para clareza:

```console
$ getuser threads

  1 conversation deserves attention:
    · Can I block time across two client calendars privately?
      reddit · 2h ago

  Replies drafted — your yes sends each:

  1  reddit · r/freelance · act_demo
  ╭─ reply ─────────────────────────────────────────────────────────╮
  │ Try sharing availability only. Create an event called “Private  │
  │ test” and check the second calendar as a guest. Can you see the │
  │ title or the meeting link, or just “Busy”?                      │
  ╰─────────────────────────────────────────────────────────────────╯
```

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

**Confira seu remote do Git antes da instalação.** O Getuser envia o nome e a URL do projeto ao serviço. A sincronização também pode enviar o remote do Git, mesmo com um `--url` diferente. Para compartilhar só uma página pública do produto, comece numa pasta sem remote e use `getuser onboard --url https://example.com` com sua própria URL.

Rode `getuser` e entre pelo navegador. O Getuser lê os metadados locais do projeto, vincula a pasta via `getuser.yaml` e mostra sua compreensão do produto.

Na pergunta do perfil, **`y` confirma, `e` pausa para correções, Enter para**. Rode `getuser` de novo para continuar. Você pode pular a conexão de canais por enquanto.

```sh
getuser product       # Capacidades, limitações e afirmações não verificadas
getuser discover      # Último scan e sinais recentes
getuser inbox --unread
```

Para nossa ferramenta de calendário, a distinção chave é se ela copia detalhes da reunião ou só marca o tempo como ocupado. Verifique isso antes de confiar num rascunho.

### 2. Dê a ele o tempo que você realmente tem

```sh
getuser today --minutes 15
```

`today` seleciona tarefas que cabem no seu tempo, em ordem, cada uma com sua razão. O padrão é 30 minutos. Num dia tranquilo, este é um resultado perfeitamente válido:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

Feche o terminal. A descoberta roda no serviço entre sessões. Amanhã, `getuser` abre seu brief: tarefas prontas, rascunhos, pendências e runs ativos. Use `getuser tasks` para o quadro inteiro, incluindo trabalho esperando uma dependência como um pull request do GitHub vinculado.

### 3. Decida o que merece resposta

```sh
getuser threads          # Lista de conversas e prévia dos rascunhos
getuser threads --json   # Ações pendentes completas, incluindo rascunhos longos
getuser connections      # Quais contas estão conectadas
```

A prévia no terminal mostra até 12 linhas por rascunho. Antes de aprovar, confira o texto completo, o destino e a conta. Os [guias de canais](channels/README.md) cobrem permissões e regras locais para [Reddit](channels/reddit.md), [GitHub Discussions](channels/github-discussions.md), [DEV](channels/devto.md), [Bluesky](channels/bluesky.md) e mais. O suporte a descoberta, publicação e relatórios varia por provedor.

| Sua decisão | Comando |
| --- | --- |
| Deixar para depois | `getuser inbox` para revisar ou adiar |
| Descartar o rascunho | `getuser threads --cancel <action-id>` |
| Aprovar uma ação real | `getuser threads --approve <action-id>` |
| Ver se foi ao ar | `getuser live --watch` |

Substitua `<action-id>` pelo ID do rascunho. **Aprovar enfileira a execução. A entrega é um resultado separado.** Ctrl+C para o acompanhamento; não cancela a ação.

## Medir a ativação

Para a ferramenta de calendário, a primeira vitória é **um bloco ocupado sincronizado sem revelar detalhes privados**. Uma reação num post não diz se isso aconteceu. O [SDK web do Getuser](https://github.com/polymerix-labs/getuser-web#readme) permite registrar esse momento.

```sh
getuser instrument       # Imprime a configuração do projeto e verifica eventos
getuser insights         # Separa achados medidos de hipóteses
getuser insights --json  # Inclui atribuição por fonte
```

| Pergunta | Onde olhar | O que fazer com a resposta |
| --- | --- | --- |
| Alguém respondeu? | `getuser report --run <run-id>` | Leia reações, comentários e custo reportados pelo provedor junto ao tópico. |
| Alguém usou a funcionalidade? | `getuser instrument` → `getuser insights` | Confira se eventos estão chegando antes de interpretar a falta de ativações. |
| O que trava a adoção? | `getuser inbox` → `getuser insights` | Procure objeções repetidas. Uma pergunta é uma pista, não uma tendência. |
| Qual projeto merece minha próxima hora? | `getuser portfolio` | Compare ativações com sessões, sinais e qualidade dos dados. |

<details>
<summary><strong>Conectar um app web ao resultado que importa</strong></summary>

Instale o [SDK de navegador](https://www.npmjs.com/package/getuser-web) no seu app web. `getuser instrument` não edita seu código.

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

Suponha que você testou o reagendamento e corrigiu um vazamento de detalhes. Com o fix deployado, registre a versão e revise o que mudou:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` registra uma versão existente. Não faz deploy de código. Volte à pergunta original com o comportamento testado e as limitações. **Essa é uma audiência de lançamento que você já sabe ajudar.**

## Comandos

Rode `getuser help` para o tour curto. **As três visões que as pessoas confundem:**

| Comando | O que você vê |
| --- | --- |
| `getuser discover` | O que as pessoas perguntam nas fontes escaneadas. |
| `getuser inbox` | O que precisa da sua atenção: respostas e follow-ups. |
| `getuser threads` | Conversas e rascunhos pendentes que você aprova ou cancela um a um. |

<details>
<summary><strong>Índice completo · 31 comandos registrados no getuser-cli 0.10.1</strong></summary>

Rode `getuser` sozinho para instalar, continuar ou ver seu brief. Substitua os valores entre colchetes pelos seus. O índice inclui comandos ausentes da ajuda curta.

| Objetivo | Comandos |
| --- | --- |
| Entrar ou limpar a sessão local | `getuser login` · `getuser logout` |
| Instalar ou vincular uma pasta | `getuser onboard` · `getuser init` |
| Verificar o arquivo do projeto localmente | `getuser validate` |
| Inspecionar o produto e suas afirmações | `getuser product` · `getuser evidence` |
| Registrar uma versão já entregue | `getuser release <version>` |
| Encontrar perguntas e triar | `getuser discover` · `getuser inbox` |
| Escolher o trabalho de hoje ou ver tudo | `getuser today` · `getuser tasks` |
| Autorizar um provedor ou revisar acesso | `getuser connect <provider>` · `getuser connections` |
| Revisar rascunhos e confirmar entrega | `getuser threads` · `getuser live` |
| Resultados e custos | `getuser report` · `getuser credits` |
| Medição e uso | `getuser instrument` · `getuser users` · `getuser insights` |
| Comparar projetos | `getuser portfolio` |
| Progresso e links públicos | `getuser progress` · `getuser share` |
| Digests | `getuser notifications` |
| Participação na rede | `getuser network` |
| Pausar ou retomar | `getuser pause` · `getuser resume` |
| Só sandbox · roteamento defeituoso na 0.10.1 | `getuser placements` |
| Depreciado · projetos antigos | `getuser plan` · `getuser launch` |

**Nota de versão:** no npm `0.10.1`, alguns subcomandos posicionais caem na visão de lista em vez de executar a mudança: criação e transições de tarefas, operações de evidence individuais, ações de insights e mudanças de rede. O comando placements também roteia mal as requisições. Não confie nessas operações nesta versão.

</details>

<details>
<summary><strong>Encontrar demanda e verificar a evidência</strong></summary>

| Comando | Para |
| --- | --- |
| `getuser discover --live` | Ver sinais chegando. Um scan quieto só descreve as fontes verificadas. |
| `getuser inbox --channel reddit` | Focar nas conversas de um canal. |
| `getuser evidence` | Revisar a biblioteca de evidência do projeto. |
| `getuser users` | Inspecionar uso e perfis inferidos. Sessões não são pessoas únicas. |
| `getuser users --pin <id>` | Salvar em `users.known` um perfil confirmado independentemente. |
| `getuser insights` | Quem precisa do produto, por que alguns não adotam, o que levou ao uso e o que testar. |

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

`getuser credits` mostra fundos disponíveis e reservados. O saldo da carteira e o orçamento EUR do YAML são controles separados. Adicionar créditos pode abrir checkout; não é consulta de saldo.

**Os placements pagos são atualmente um sandbox**, não uma oferta de inventário real nem alcance garantido. Um placement real exige um parceiro contratado e aprovação separada de um valor máximo. Uma reserva bloqueia fundos; um rascunho não é prova de entrega. Uma ordem incerta precisa de reconciliação antes de nova tentativa.

</details>

<details>
<summary><strong>Explorar recomendações opt-in entre produtos</strong></summary>

`getuser network` mostra participação, recomendações e contagens medidas. Um anfitrião declara onde uma recomendação poderia aparecer, como um estado vazio. Ambos os produtos precisam consentir antes de ir ao ar. O anfitrião também deve integrar o [SDK web](https://github.com/polymerix-labs/getuser-web) para exibi-la.

Matches são propostas. Qualquer lado pode recusar ou suspender uma recomendação. Placements patrocinados são rotulados, e a atribuição usa chaves de referência opacas em vez de passar identidades de usuários entre produtos.

</details>

<details>
<summary><strong>Usar a CLI em scripts ou num projeto existente</strong></summary>

```sh
getuser validate              # Verificação local; config inválida sai com 2
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

Nos comandos suportados, `--json` escreve dados no stdout. **Não** é um dry run. Para `getuser validate --json`, verifique o array `errors` retornado. Use `NO_COLOR=1` para logs simples.

`getuser pause --run <run-id>` mira um run; `getuser resume` retoma o projeto. Pausar não retira posts publicados nem reverte cobranças.

</details>

## Ajuda

| O que você vê | O que tentar |
| --- | --- |
| Falta `threads` ou a ajuda começa com `plan` | Confira `npm ls -g getuser-cli --depth=0`, depois `npm install -g getuser-cli@latest`. O pacote `0.10.1` reporta um número antigo com `--version`. |
| `getuser` só oferece `serve` e `migrate` | Seu shell achou o servidor Python. Rode `npx getuser-cli@latest --help` ou desative o ambiente Python. |
| Sem remote do Git | `getuser onboard --url https://example.com` com a URL pública do seu projeto. |
| Ainda sem conversas | Veja `getuser product`, depois `getuser discover` para o último scan. Confira o acesso às fontes com `getuser connections`. |
| `Could not reach Getuser` | Ajuda e validação funcionam local. Login, descoberta e relatórios exigem o serviço. `GETUSER_API` aponta para `https://api.getuser.io` por padrão; use só um endpoint em quem confia seu token. |

## Experimente na funcionalidade que você acabou de entregar

Escolha uma pergunta que sua funcionalidade responde. Rode `getuser` no projeto, depois `getuser discover`. Se as palavras que as pessoas usam forem melhores que as do seu README, comece por aí.

[Pegar a CLI](https://www.npmjs.com/package/getuser-cli) · [Guias de canais](channels/README.md) · [SDK web](https://github.com/polymerix-labs/getuser-web#readme) · [Contribuir](../CONTRIBUTING.md) · [Reportar um issue](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
