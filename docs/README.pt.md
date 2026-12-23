<!--
  README for github.com/polymerix-labs/getuser-cli
  Logos are served from https://getuser.io/brand — the official brand kit. Never retype the triangle as a character.
-->

<p align="center">
  <a href="https://getuser.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://getuser.io/brand/getuser-logo-dark.svg">
      <img alt="getuser" src="https://getuser.io/brand/getuser-logo-light.svg" height="56">
    </picture>
  </a>
</p>

<h1 align="center">Enquanto você constrói, o Getuser encontra seus usuários.</h1>

<p align="center">
  <strong>Distribuição Contínua para Builders.</strong><br>
  O comando que faltava depois do deploy.
</p>

<p align="center">
  Você entregou. Em algum lugar, alguém quer exatamente o que você construiu.<br>
  O Getuser encontra essa pessoa, verifica se seu produto realmente resolve o problema dela,<br>
  ajuda você a apresentar a prova — e diz se isso realmente ajudou.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="versão npm" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="downloads npm" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#seu-ci-está-verde-e-a-sua-distribuição"><img alt="Distribuição Contínua com Getuser" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#instalação"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="licença MIT" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Getuser no Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="Getuser no YouTube" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>Site</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>Manifesto</strong></a> ·
  <a href="#instalação"><strong>Instalação</strong></a> ·
  <a href="#os-comandos"><strong>Comandos</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>Assista</strong></a>
</p>

<p align="center">
  <sub>
    <a href="../README.md">English</a> ·
    <a href="README.fr.md">Français</a> ·
    <a href="README.es.md">Español</a> ·
    <a href="README.de.md">Deutsch</a> ·
    <strong><a href="README.pt.md">Português</a></strong> ·
    <a href="README.ja.md">日本語</a> ·
    <a href="README.ko.md">한국어</a> ·
    <a href="README.zh.md">中文</a> ·
    <a href="README.hi.md">हिन्दी</a> ·
    <a href="README.ar.md">العربية</a>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← the step that was missing
```

<br>

## Instalação

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** Rode dentro da pasta do seu projeto. Sem orçamento de anúncios, nada para escrever de antemão, nada enviado sem você.

Isso é todo o setup. Um login com o GitHub, confirme o produto que você quer acompanhar, e o mesmo comando vira seu ponto de retorno diário.

### Seu CI está verde. E a sua distribuição?

Você integra continuamente. Você faz deploy continuamente. **Agora você distribui continuamente.**

[![Distribuição Contínua com Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

Mostre que seu trabalho vai além do deploy. Coloque este badge ao lado do CI no seu README:

```md
[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## A criação de software está acelerando. A atenção humana, não.

A IA permite que qualquer pessoa transforme uma ideia em software funcionando numa tarde. Desenvolvedores, founders, indie hackers, designers, estudantes com uma ideia — o mundo está produzindo mais software do que nunca.

Encontrar as pessoas que querem esse software ainda exige uma profissão diferente.

Ótimos produtos continuam desaparecendo — **não porque não funcionam, mas porque as pessoas certas nunca ficam sabendo deles.** Construir ganhou uma tarde. Ser encontrado ainda é um dia de lançamento, um post de sorte, ou uma audiência que você não tem.

A distribuição virou um dos maiores gargalos do software. **O Getuser existe para removê-lo.**

<br>

## Duas pessoas com o mesmo problema. Elas nunca se encontram.

> **Domingo, 23:47.** Maya entrega o **Pinefind**, um CLI de busca de código local.
> Na segunda, ela encara a página do npm. `212 downloads · 0 conversations`. Ela não consegue saber se alguém precisava dele.
>
> **Na mesma semana.** Um time abre a thread `#128` no GitHub: *"Precisamos de busca de código que nunca saia da nossa rede."*
> 14 comentários. Nenhuma resposta. Eles nunca ouviram falar do Pinefind.

Uma construiu a solução. A outra está procurando por ela — em palavras que a primeira nunca buscaria.

Maya chama o Pinefind de *motor de indexação semântica*. O time nunca diz "indexação". Dizem *o código deles não pode sair do escritório*. Ferramentas de palavra-chave procuram "Pinefind" ou "indexação semântica" e não acham nada. **O Getuser entende o que a pessoa precisa e verifica se seu produto realmente faz isso:**

| As palavras delas | Seu produto |
| --- | --- |
| *"Nosso código-fonte não pode sair do escritório."* | Indexação e inferência rodam 100% localmente |
| *"Não sei como a função se chama."* | Busca pelo que o código faz, não pelo nome |
| *"Temos 40 repositórios."* | Uma consulta em todos os repos |

**Vocês deveriam ter se encontrado. Agora se encontram.** O Getuser encontra a pessoa, explica por que ela combina, redige uma primeira resposta honesta — e não envia nada sem você.

<br>

## O deploy virou infraestrutura. A distribuição é a próxima.

Você pode construir, publicar no mundo inteiro, receber pagamentos e observar produção sem sair do seu workflow. Depois, encontrar usuários vira um segundo trabalho, feito em outro lugar, por um tipo diferente de pessoa.

Cada etapa de publicar software ganhou sua infraestrutura. Exceto uma.

```text
✓ Source control          git push
✓ Continuous integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

Acreditamos que a distribuição deveria ser uma **propriedade nativa do software** — programável, contínua, mensurável, versionável e parte do ciclo de desenvolvimento. Tão natural quanto um `package.json`, um `Dockerfile` ou um arquivo de CI.

**Você constrói. Você roda. Você distribui.**

<br>

---

## Não um lançamento. Um loop que roda a cada release.

Um lançamento é um dia só. O Getuser é um loop. Cada release pode destravar uma audiência. Cada objeção pode virar uma oportunidade futura. Cada aprendizado molda o que você constrói em seguida.

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   você       você        getuser       getuser    getuser     getuser          você        getuser       você
```

| Etapa | Quem | O que acontece |
| --- | --- | --- |
| **Understand** | Getuser | Lê seu código, README e notas de release. Constrói um perfil vivo do que o produto realmente faz — e do que ainda não faz. |
| **Discover** | Getuser | Escuta conversas públicas no GitHub, Reddit, Hacker News, Stack Overflow, Discord, X e mais. Encontra pessoas descrevendo o problema — mesmo quando nunca citam seu produto. |
| **Match** | Getuser | Compara a necessidade com capacidades reais. Diz quando não é um fit — e guarda a objeção. |
| **Demonstrate** | Getuser | Propõe a prova que resolve a dúvida específica: um benchmark, um exemplo mínimo, uma verificação de rede. |
| **Distribute** | **Você** | Você revisa, edita, aprova ou recusa. Nada é enviado sem a sua decisão. |
| **Learn** | Getuser | Acompanha quais conversas levaram a uso real, quais fontes convertem e quais produzem ruído. Alimenta o próximo release com isso. |

### O "ainda não" de ontem vira a resposta de hoje

> **Segunda.** O Getuser encontra a issue `#128` no GitHub: *"Posso usar isso com Ollama? Nosso código-fonte não pode sair do escritório."*
> **Veredito:** match parcial — **bloqueado** pela inferência remota na v1.7. **Guardado, não enviado.** A objeção é salva.
>
> **Duas semanas depois.** Maya lança `feat: local inference with Ollama` na v1.8.
>
> **O Getuser reconecta.** A objeção antiga é resolvida pelo novo release. O match agora é **forte**. Uma resposta é redigida com a prova. Maya aprova.

Uma linha de changelog encontra a pessoa para quem foi escrita. Isso é Distribuição Contínua.

<br>

## Sete formas de responder. Só uma é um pitch.

Um gerador de mensagens sempre escreve uma mensagem. **O Getuser decide primeiro — e não dizer nada é um resultado normal.**

| Decisão | O que o Getuser faz |
| --- | --- |
| **Help** | Dá um comando de diagnóstico sem mencionar seu produto. |
| **Ask** | Esclarece a necessidade — "offline" significa sem internet, ou sem dados saindo? |
| **Show** | Compartilha um pequeno exemplo reproduzível que resolve a questão. |
| **Recommend** | Sugere o produto — **somente** quando uma capacidade disponível atende à necessidade. *O único pitch.* |
| **Come back later** | Guarda uma objeção ligada a um limite que pode desaparecer num release futuro. |
| **Learn** | Lembra algo útil sem entrar na thread. |
| **Ignore** | Descarta um match superficial ou uma intervenção fora de lugar. |

## A prova certa depende da dúvida.

Sugerir um teste, executá-lo e conhecer o resultado são três coisas diferentes. O Getuser mantém as três separadas.

| A dúvida | A prova |
| --- | --- |
| *"É mais rápido?"* | Um benchmark, com método e condições. |
| *"Funciona no meu setup?"* | Um exemplo mínimo naquele ambiente. |
| *"Meus dados saem daqui?"* | Uma verificação do comportamento real de rede. |
| *"Quanto trabalho ele economiza?"* | Um antes / depois numa tarefa real. |

<br>

---

## Os comandos

| Comando | O que faz |
| --- | --- |
| `getuser` | O que aconteceu enquanto você construía, e o que importa hoje. |
| **Explore** | |
| `getuser discover` | Encontra pessoas que precisam do seu produto — pessoas descrevendo problemas que ele resolve. |
| `getuser inbox` | Revise conversas e aja. Ler não publica nada. |
| `getuser product` | Veja o que o Getuser sabe sobre seu produto, e de onde vem cada afirmação. |
| `getuser learn` | Veja o que o mercado está te ensinando — observações, hipóteses e o próximo teste, mantidos separados. |
| `getuser progress` | Veja seu progresso de distribuição — trabalho significativo ao longo do tempo, não volume de mensagens. |
| **Setup** | |
| `getuser sdk` | Opcional: meça o uso real do produto — o que acontece depois do clique. |
| `getuser validate` | Verifique o `getuser.yaml` localmente — regras de distribuição revisadas num pull request. |
| **Preferências** | |
| `getuser notifications` | Configure seu resumo diário ou semanal. |
| `getuser share` | Compartilhe seu progresso numa página pública — revogável a qualquer momento. |
| `getuser logout` | Saia da sua conta. |

`getuser --help` e `getuser <command> --help` funcionam totalmente offline: pedir ajuda nunca autentica, abre um navegador ou lê o estado do projeto.

<details>
<summary><strong><code>getuser discover</code></strong> — demanda, qualificada contra seu produto</summary>

<br>

```text
$ getuser discover
Discover · Pinefind                                        ● Listening
84 relevant signals · 8 worth reviewing · 4 blocked
──────────────────────────────────────────────────────────────────────
● Strong match      GitHub · #104 · 8m
  "I know what the function does. I have no idea what it's called.
   How do I find it in 40 repos?"
  Why it fits       Pinefind searches by intent.

◐ Partial match     GitHub · #128 · 12m
  "Can I use this with Ollama? Our source code can't leave the office."
  Blocked by        Remote inference in v1.7
  Saved for         A release that supports local inference
```

```sh
getuser discover            # em um TTY: acompanha ao vivo — visão persistida primeiro, depois novos eventos
getuser discover --once     # renderização finita a partir de dados persistidos
getuser discover --live     # acompanhamento explícito, mesmo em pipe
getuser discover --json     # exatamente um documento JSON no stdout
getuser discover --live --json   # uma linha de snapshot, depois eventos NDJSON tipados
```

O modo ao vivo retoma exatamente de onde parou — sem lacunas, sem duplicatas, mesmo após uma reconexão. Fechar o terminal, `q` ou `Ctrl+C` nunca para um scan rodando no servidor.

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — o espaço de decisão</summary>

<br>

A caixa de entrada é onde as decisões de distribuição acontecem: conversas que precisam de você, respostas redigidas para sua revisão, follow-ups em threads que esfriaram.

Navegue pelos itens, abra um, **aprove** o rascunho, **edite** antes, ou **cancele**. Editar invalida a aprovação anterior — o que é enviado é o que você viu por último. Toda mutação pede confirmação. Um `getuser inbox` simples nunca escreve nada.

```sh
getuser inbox          # revisão interativa
getuser inbox --json   # inspecione rascunhos e conversas a partir de um script
```

> Decisões de item único via script (`review`, `approve`, `edit`, `cancel`) estão **indisponíveis nesta versão** até que uma aprovação possa ser vinculada à revisão exata que você revisou. Use a caixa de entrada interativa.

</details>

<details>
<summary><strong><code>getuser product</code></strong> — um perfil vivo e corrigível</summary>

<br>

Veja as afirmações que o Getuser usa para casar demanda, a evidência por trás de cada afirmação, os limites que ele aprendeu — e quais conversas estão bloqueadas por qual limite neste momento.

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

Uma correção mostra a prévia do diff primeiro e é enviada contra a revisão que você realmente viu. Um conflito de versão significa reler — nunca uma sobrescrita silenciosa.

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — o que o mercado ensina</summary>

<br>

Quais respostas viraram conversas, quais conversas viraram ativação, quais fontes produzem demanda que converte — e quais produzem ruído. Observações, hipóteses e o próximo teste são mantidos separados.

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — o placar que se move</summary>

<br>

`getuser progress` mostra seu score de distribuição, o delta em relação à janela anterior e a tendência. `getuser share` o publica numa página pública — revogável a qualquer momento, sem cache, então a revogação é real.

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — o resumo</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## Distribution as Code

Suas regras de distribuição vivem no repositório, no `getuser.yaml`. Seu time discute sobre elas num pull request, como o resto do software.

```yaml
# getuser.yaml
project: prj_8xk2
url: https://github.com/maya/pinefind

distribution:
  trigger: release        # release | manual — quando o trabalho de distribuição começa
  approval: required      # required | auto — nada é enviado sem você por padrão
  budget:
    monthly: 0            # distribuição somente gratuita; taxas de terceiros ainda podem se aplicar

privacy:
  mode: anonymous         # anonymous | consented — para uso medido com o SDK
```

```sh
$ getuser validate
✓ getuser.yaml is valid locally
```

`getuser validate` roda inteiramente offline, aplica as mesmas regras do serviço e sai com código não-zero em caso de erro — então ele entra direto no CI. Ele também pega arquivos bem tipados que não significam nada: `approval: auto` com orçamento zero é rejeitado, porque se contradiz.

A configuração sincroniza explicitamente. Um pull numa segunda máquina nunca sobrescreve edições locais silenciosamente — conflitos aparecem, não se resolvem sozinhos.

<br>

## Onde ele ouve. Onde ele pode responder.

O Getuser escuta conversas públicas onde builders e usuários realmente conversam — **GitHub, Reddit, Hacker News, Stack Overflow, Discord, X** e mais.

As respostas vão onde pertencem: uma resposta numa conversa, um walkthrough numa publicação, um aviso de migração onde usuários existentes já leem atualizações. Adaptadores cobrem comunidades de desenvolvedores (GitHub Discussions, DEV, Hashnode, Lemmy, Reddit), redes sociais e federadas, espaços de mensagens e times, fóruns e blogs.

**Leia os guias por canal → [`docs/channels`](docs/channels/README.md)**

Políticas de provedores, moderadores locais e permissões de conta sempre têm precedência. Um guia descreve um adaptador — não é uma promessa de que todo provedor está habilitado ou que toda conta pode publicar.

<br>

## Feito para máquinas também

Nada decorativo chega ao `stdout`. A história humana vive no `stderr`; o `stdout` é para seus scripts.

- `--json` em todo comando que produz dados — exatamente um documento JSON.
- `--live --json` transmite NDJSON tipado: `snapshot`, `stream_cursor`, `event`, `resync`, `revoked`, `error`.
- Códigos de saída honestos: `0` sucesso · `2` entrada inválida ou erros de validação · não-zero sempre significa falha.
- Combinações inválidas de flags são rejeitadas **antes de qualquer acesso à rede**.
- Ler nunca muta. Escrever sempre confirma.
- `GETUSER_API` aponta para outro servidor.

Toda visão distingue três estados: **ainda sem dados**, **dados sendo buscados** e **serviço inalcançável**. Uma caixa de entrada vazia não é uma caixa de entrada quebrada. Nunca um spinner eterno, nunca um número fabricado.

**Contrato completo → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### Para onde vamos

Distribuição embutida nos lugares onde software é feito — ambientes de desenvolvimento, repositórios, plataformas de criação e agentes de IA — tão natural quanto o deploy é hoje.

```text
✓ Application created
✓ Database configured
✓ Authentication connected
✓ Payments integrated
✓ Application deployed

? Would you like me to find your first users?
  › Yes, with my permission
    Not now
```

*Isso é uma direção, não uma funcionalidade.*

<br>

---

## Dez princípios para a Distribuição Contínua

1. **O software deveria alcançar as pessoas que o querem.** Não as mais fáceis de alcançar. As pessoas cuja vida melhora.
2. **A distribuição deveria ser contínua, não um evento de lançamento.** Cada release é uma nova chance de ser encontrado — ou de ser encontrado de novo.
3. **Entender usuários reais deveria guiar o desenvolvimento do produto.** O que as pessoas pedem, e o que as trava, é input de produto.
4. **Relevância importa mais que alcance.** Uma conversa certa vale mais que mil impressões.
5. **Demonstração é mais poderosa que promoção.** Mostre algo verificável. Deixe as pessoas checarem a afirmação.
6. **Resultados significativos importam mais que métricas de vaidade.** Alguém realmente usou? Todo o resto é ruído.
7. **Builders deveriam manter o controle.** Nada é enviado, publicado ou comprado sem a sua decisão.
8. **Cada release é uma oportunidade de aprender e reconectar.** O "ainda não" de ontem pode virar a resposta de hoje.
9. **Desenvolvimento de produto e distribuição deveriam evoluir juntos.** Um loop de feedback, não dois departamentos.
10. **A distribuição deveria ser nativa à criação de software.** Tão natural quanto um `package.json`, um `Dockerfile` ou um arquivo de CI.

Antes de cada match, cada rascunho e cada recomendação, o Getuser faz uma pergunta: ***a vida de quem melhora se isso funcionar?*** Às vezes a resposta honesta é "ainda não" — e então esperamos pelo release que muda isso.

**Leia o manifesto → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Por que o Getuser existe

> *"A distribuição deveria ser uma propriedade do software, não um privilégio de quem já tem audiência."*

O trabalho não termina quando o software funciona em produção. A pergunta real é se ele alcança as pessoas que o querem — e melhora algo para elas.

> *"Estamos entrando num mundo onde qualquer pessoa pode construir software. Quero garantir que qualquer pessoa também possa encontrar usuários."*
>
> — **Daryl Eyinga**, fundador do Getuser · Senior DevOps Engineer

<br>

---

## FAQ

<details>
<summary><strong>Isso é um robô de spam?</strong></summary>

<br>

Não. O Getuser decide antes de escrever, e não dizer nada é um resultado normal. Não há divulgação em massa, nada é enviado sem a sua aprovação, a aprovação é `required` por padrão no `getuser.yaml`, e as regras das comunidades e políticas dos provedores sempre têm precedência.

</details>

<details>
<summary><strong>Preciso de audiência, orçamento de anúncios ou background em marketing?</strong></summary>

<br>

Não. Essa é a ideia. O Getuser parte do que você já tem — seu código, seu README, suas notas de release — e encontra as pessoas que já estão descrevendo o problema que você resolveu.

</details>

<details>
<summary><strong>Preciso instalar um SDK?</strong></summary>

<br>

Não. O SDK é opcional. Sem ele, o Getuser ainda entende seu produto, encontra demanda e redige respostas. Com ele (`getuser sdk`), o loop se fecha em evidência: esta resposta levou a este usuário que fez esta coisa.

</details>

<details>
<summary><strong>O que acontece quando fecho o terminal?</strong></summary>

<br>

O trabalho continua no servidor, dentro dos limites e do orçamento que você definiu. Da próxima vez que rodar `getuser`, o resumo mostra o que aconteceu enquanto você construía.

</details>

<details>
<summary><strong>Pago por cada pessoa encontrada?</strong></summary>

<br>

Não. Não há cobrança por contato e nenhuma promessa de usuários, conversões ou receita. Uma busca pode não encontrar nada, ou concluir que seu produto ainda não é um fit — isso também é trabalho, e um resultado honesto.

</details>

<details>
<summary><strong>Posso controlar o uso em segundo plano?</strong></summary>

<br>

Sim: um teto diário de trabalho em créditos, acompanhamento de consumo por projeto, um botão de pausa e alertas. Recarga automática é uma permissão separada que você concede explicitamente, com um teto mensal de gastos.

</details>

<br>

## Comunidade e suporte

- **Veja em ação** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **Apoie o lançamento** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **Bugs e pedidos de funcionalidade** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **O tour rápido, offline** — `getuser --help`
- **Em dúvida sobre seu setup** — `getuser validate`
- **Contribuindo** — [CONTRIBUTING.md](CONTRIBUTING.md) · **Releases** — [CHANGELOG.md](CHANGELOG.md)
- **Assets da marca** — [getuser.io/brand](https://getuser.io/brand)

Se o Getuser ajudou um dos seus releases a encontrar a pessoa para quem foi escrito, **[dê uma estrela no repo](https://github.com/polymerix-labs/getuser-cli)** — é assim que outros builders também o encontram.

<br>

## Licença

[MIT](LICENSE) © Polymerix Labs Ltd

<br>

<p align="center">
  <a href="https://getuser.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://getuser.io/brand/getuser-logo-dark.svg">
      <img alt="getuser" src="https://getuser.io/brand/getuser-logo-light.svg" height="28">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Você constrói. Você roda. Você distribui.</strong><br>
  <sub>Todo ótimo produto merece uma chance de encontrar seus usuários.</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
