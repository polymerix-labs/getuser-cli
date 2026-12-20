<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <b>🇪🇸 Español</b> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">Encuentra a las personas que ya piden lo que construiste.</h1>

<p align="center">
  <strong>Distribución para desarrolladores, desde la terminal.</strong><br>
  Getuser encuentra preguntas relevantes, redacta respuestas para tu revisión y muestra qué conversaciones llevan al uso del producto.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">Sitio web</a> · <a href="#inicio-rápido">Documentación</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#la-primera-conversación">Demo</a> · <a href="channels/README.md">Canales</a> · <a href="#comandos">Comandos</a> · <a href="#medir-la-activación">Medición</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Última versión npm" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#inicio-rápido"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="Estado de CI" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="Issues de GitHub" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="SDK web para medir la activación" src="https://img.shields.io/badge/Web_SDK-Medir_la_activacion-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="Buscar getuser-cli en YouTube" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Compartir Getuser en Reddit" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Buscar Getuser en Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · Ejecuta dentro de tu proyecto. [¿Repositorio privado? Lee esto primero.](#inicio-rápido)

Inicia sesión una vez para explorar la demanda. No necesitas cuenta de publicación, SDK de seguimiento ni presupuesto de anuncios para empezar.

## Distribution as Code

**Entrega una funcionalidad y el experimento para encontrar a sus primeros usuarios en la misma pull request.**

Getuser crea `getuser.yaml` en tu proyecto. Conserva tu ID generado y la configuración del SDK. Revisa las reglas como código:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # Revisar primero
  budget:
    monthly: 0        # EUR 0
  test: true          # Comparar canales
```

Con `test: true` puedes comparar canales elegibles manteniendo la revisión manual y un **presupuesto de 0 €**. Con el [seguimiento de activación](#medir-la-activación), respondes una pregunta mejor que "¿Qué post tuvo más likes?" **¿Cuál trajo gente que usó la funcionalidad?**

| Dónde estás | Empieza por | Un resultado útil |
| --- | --- | --- |
| Validando una idea | `getuser discover` | Las palabras que la gente usa para describir el problema. |
| Lanzando un proyecto open source | `getuser threads` | Una pregunta concreta que puedes responder, con un borrador para revisar. |
| Operando un SaaS | `getuser insights` | Evidencia sobre qué fuentes llevan a la activación, con la [medición](#medir-la-activación) en marcha. |
| Repartiendo tiempo entre proyectos | `getuser portfolio` | Una comparación que muestra sobre cuántos datos se apoya cada recomendación. |

<details>
<summary><strong>Cómo validar, sincronizar y cambiar tus reglas</strong></summary>

Ejecuta `getuser validate` en local y revisa `git diff -- getuser.yaml`. La validación comprueba el archivo, no los permisos de las cuentas. Un push de Git por sí solo no sincroniza nada. Al registrar una versión entregada, `getuser release <version>` envía la configuración sin el bloque `sdk`, junto con el remote de Git.

| Opción | Qué cambia |
| --- | --- |
| `distribution.approval` | La revisión es el valor por defecto. `auto` puede publicar acciones gratuitas elegibles sin otra confirmación. |
| `distribution.budget.monthly` | El techo de gasto en EUR. Subirlo no financia tu monedero. |
| `distribution.test` | `true` solicita una comparación. Los destinos reales dependen de las capacidades de los canales y del acceso. |
| `distribution.schedule.at` | Solicita una hora de publicación en formato ISO 8601. Comprueba el run con `getuser live`. |
| `distribution.history` | Da contexto sobre posts anteriores. Una URL no autoriza una cuenta. |
| `users.known` | Registra roles y problemas confirmados. Omites datos personales. |

Mantén los tokens de sesión y las claves de proveedores fuera de Git. Usa `getuser connect <provider>` para el acceso a canales. El token del SDK es una clave de eventos publicable, no tu sesión.

</details>

## La primera conversación

Acabas de entregar **"sincronización bidireccional de calendarios"**. Podrías pasar la noche escribiendo un post de lanzamiento. O encontrar esta pregunta:

> Mis clientes me reservan a la misma hora. ¿Puedo bloquear tiempo en ambos calendarios sin que ningún cliente vea para quién más trabajo?

El freelance no busca *sincronización bidireccional*. Intenta proteger una relación con un cliente.

Así se ve la CLI con un hilo y un borrador ficticios, acortados por claridad:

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

El borrador ni siquiera necesita un enlace. Lee el hilo original, revisa las reglas de la comunidad y asegúrate de que el consejo funcione para esos calendarios. Si mencionas tu herramienta, di que la construiste.

Ahora imagina la réplica: *"¿También oculta el enlace de la reunión cuando alguien la reprograma?"*

Eso es un test de regresión, una línea para tu documentación y una razón para volver a esa persona cuando lo entregues. Una vez verificado el comportamiento, podría incluso cambiar la primera frase de tu página:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**Una conversación te acaba de dar un caso de prueba, un mejor argumento y alguien a quien hacer seguimiento.**

## Inicio rápido

### 1. Comprueba qué entendió Getuser

**Revisa tu remote de Git antes de la instalación.** Getuser envía el nombre y la URL del proyecto al servicio. La sincronización también puede enviar el remote de Git, incluso con un `--url` distinto. Para compartir solo una página pública del producto, empieza en una carpeta sin remote de Git y usa `getuser onboard --url https://example.com` con tu propia URL.

Ejecuta `getuser` e inicia sesión en el navegador. Getuser lee los metadatos locales del proyecto, vincula la carpeta mediante `getuser.yaml` y muestra su comprensión de tu producto.

En la pregunta del perfil, **`y` confirma, `e` pausa para correcciones, Enter detiene**. Ejecuta `getuser` de nuevo para reanudar. Puedes omitir la conexión de canales por ahora.

```sh
getuser product       # Capacidades, limitaciones y afirmaciones sin verificar
getuser discover      # Último escaneo y señales recientes
getuser inbox --unread
```

Para nuestra herramienta de calendario, la distinción clave es si copia los detalles de la reunión o solo marca el tiempo como ocupado. Verifícalo antes de confiar en un borrador.

### 2. Dale el tiempo que realmente tienes

```sh
getuser today --minutes 15
```

`today` selecciona tareas que caben en tu tiempo, en orden, cada una con su razón. El valor por defecto es 30 minutos. En un día tranquilo, este es un resultado perfectamente válido:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

Cierra la terminal. El descubrimiento corre en el servicio entre sesiones. Mañana, `getuser` abre tu brief: tareas listas, borradores, pendientes y runs activos. Usa `getuser tasks` para todo el tablero, incluido el trabajo que espera una dependencia como una pull request de GitHub vinculada.

### 3. Decide qué merece una respuesta

```sh
getuser threads          # Lista de conversaciones y vista previa de borradores
getuser threads --json   # Acciones pendientes completas, con borradores largos
getuser connections      # Qué cuentas están conectadas
```

La vista previa muestra hasta 12 líneas por borrador. Antes de aprobar, revisa el texto completo, el destino y la cuenta. Las [guías de canales](channels/README.md) cubren permisos y reglas locales para [Reddit](channels/reddit.md), [GitHub Discussions](channels/github-discussions.md), [DEV](channels/devto.md), [Bluesky](channels/bluesky.md) y más. El soporte de descubrimiento, publicación e informes varía según el proveedor.

| Tu decisión | Comando |
| --- | --- |
| Dejarlo para luego | `getuser inbox` para revisar o posponer |
| Descartar el borrador | `getuser threads --cancel <action-id>` |
| Aprobar una acción real | `getuser threads --approve <action-id>` |
| Ver si salió publicada | `getuser live --watch` |

Sustituye `<action-id>` por el ID del borrador. **Aprobar encola la ejecución. La entrega es un resultado aparte.** Ctrl+C detiene el seguimiento; no cancela la acción.

## Medir la activación

Para la herramienta de calendario, la primera victoria es **un bloque ocupado sincronizado sin revelar datos privados**. Una reacción en un post no puede decirte si eso ocurrió. El [SDK web de Getuser](https://github.com/polymerix-labs/getuser-web#readme) te permite registrar ese momento.

```sh
getuser instrument       # Imprime la configuración del proyecto y verifica eventos
getuser insights         # Separa hallazgos medidos de hipótesis
getuser insights --json  # Incluye atribución por fuente
```

| Pregunta | Dónde mirar | Qué hacer con la respuesta |
| --- | --- | --- |
| ¿Alguien respondió? | `getuser report --run <run-id>` | Lee reacciones, comentarios y coste reportados por el proveedor junto al hilo. |
| ¿Alguien usó la funcionalidad? | `getuser instrument` → `getuser insights` | Comprueba que llegan eventos antes de interpretar la falta de activaciones. |
| ¿Qué frena la adopción? | `getuser inbox` → `getuser insights` | Busca objeciones repetidas. Una pregunta es una pista, no una tendencia. |
| ¿Qué proyecto merece mi próxima hora? | `getuser portfolio` | Compara activaciones junto a sesiones, señales y calidad de datos. |

<details>
<summary><strong>Conectar una app web al resultado que te importa</strong></summary>

Instala el [SDK de navegador](https://www.npmjs.com/package/getuser-web) en tu app web. `getuser instrument` no edita tu código.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// Inicializa solo tras obtener el consentimiento requerido.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Tu app emite esto solo cuando el bloque ocupado está confirmado.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

Registrar un evento y contarlo como activación son pasos distintos. En este ejemplo, la definición de activación del proyecto es `{"kind":"action","name":"private_conflict_blocked"}` mediante `PUT /v1/projects/{project_id}/activation`.

Mantén nombres de clientes, enlaces de reuniones y detalles de eventos fuera del analytics. Revisa también URLs y errores. No uses un token de sesión en código del navegador.

Los enlaces etiquetados pueden conectar el uso con una acción concreta. Una respuesta útil sin enlace aún puede generar feedback, pero no cuentes un registro posterior como su resultado sin evidencia.

</details>

### Cierra el ciclo cuando entregues

Supón que probaste la reprogramación y corregiste una fuga de detalles. Con el fix desplegado, registra la versión y revisa qué cambió:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` registra una versión existente. No despliega código. Vuelve a la pregunta original con el comportamiento probado y las limitaciones. **Esa es una audiencia de lanzamiento que ya sabes ayudar.**

## Comandos

Ejecuta `getuser help` para el tour corto. **Las tres vistas que la gente suele confundir:**

| Comando | Qué ves |
| --- | --- |
| `getuser discover` | Lo que la gente pregunta en las fuentes escaneadas. |
| `getuser inbox` | Lo que necesita tu atención: respuestas y seguimientos. |
| `getuser threads` | Conversaciones y borradores pendientes que puedes aprobar o cancelar uno a uno. |

<details>
<summary><strong>Índice completo · 31 comandos registrados en getuser-cli 0.10.1</strong></summary>

Ejecuta `getuser` solo para instalar, reanudar o ver tu brief. Sustituye los valores entre corchetes por los tuyos. El índice incluye comandos ausentes de la ayuda corta.

| Objetivo | Comandos |
| --- | --- |
| Iniciar sesión o limpiar la sesión local | `getuser login` · `getuser logout` |
| Instalar o vincular una carpeta | `getuser onboard` · `getuser init` |
| Comprobar el archivo del proyecto en local | `getuser validate` |
| Inspeccionar el producto y sus afirmaciones | `getuser product` · `getuser evidence` |
| Registrar una versión ya entregada | `getuser release <version>` |
| Encontrar preguntas y clasificar | `getuser discover` · `getuser inbox` |
| Elegir el trabajo de hoy o ver todo | `getuser today` · `getuser tasks` |
| Autorizar un proveedor o revisar acceso | `getuser connect <provider>` · `getuser connections` |
| Revisar borradores y confirmar entrega | `getuser threads` · `getuser live` |
| Resultados y costes | `getuser report` · `getuser credits` |
| Medición y uso | `getuser instrument` · `getuser users` · `getuser insights` |
| Comparar proyectos | `getuser portfolio` |
| Progreso y enlaces públicos | `getuser progress` · `getuser share` |
| Digests | `getuser notifications` |
| Pertenencia a la red | `getuser network` |
| Pausar o reanudar | `getuser pause` · `getuser resume` |
| Solo sandbox · enrutado defectuoso en 0.10.1 | `getuser placements` |
| Obsoleto · solo proyectos antiguos | `getuser plan` · `getuser launch` |

**Nota de versión:** en npm `0.10.1`, algunos subcomandos posicionales caen en la vista de lista en lugar de realizar el cambio: creación y transiciones de tareas, operaciones de evidence individuales, acciones de insights y cambios de red. El comando placements también enruta mal las peticiones. No confíes en estas operaciones en esta versión.

</details>

<details>
<summary><strong>Encontrar demanda y verificar la evidencia</strong></summary>

| Comando | Para |
| --- | --- |
| `getuser discover --live` | Ver llegar las señales. Un escaneo tranquilo solo describe las fuentes revisadas. |
| `getuser inbox --channel reddit` | Centrarse en las conversaciones de un canal. |
| `getuser evidence` | Revisar la biblioteca de evidencia del proyecto. |
| `getuser users` | Inspeccionar uso y perfiles inferidos. Las sesiones no son personas únicas. |
| `getuser users --pin <id>` | Guardar en `users.known` un perfil confirmado de forma independiente. |
| `getuser insights` | Quién necesita el producto, por qué algunos no adoptan, qué llevó al uso y qué probar después. |

</details>

<details>
<summary><strong>Crear un hábito, recibir un digest, compartir progreso</strong></summary>

`getuser progress` muestra un calendario de diez semanas y explica el Distribution Score de 28 días. Los resultados se reportan aparte. Un score mayor habla del trabajo hecho, no de clientes ganados.

```sh
getuser notifications                         # Preferencias y último digest
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # Desactivar digests
```

Para compartir tu trabajo, activa primero el espacio público del proyecto en la consola. `getuser share` imprime la página de progreso, la tarjeta social y los enlaces de badges para el README. La visibilidad es configurable: `getuser share --on calendar --off score,outcomes` hace público el calendario manteniendo ocultos score y resultados.

</details>

<details>
<summary><strong>Entender los costes antes del alcance de pago</strong></summary>

`getuser credits` muestra fondos disponibles y reservados. El saldo del monedero y el presupuesto EUR del YAML son controles separados. Añadir créditos puede abrir un checkout; no es una consulta de saldo.

**Los placements de pago son actualmente un sandbox**, no una oferta de inventario real ni alcance garantizado. Un placement real exige un partner contratado y la aprobación separada de un importe máximo. Una reserva bloquea fondos; un borrador no es prueba de entrega. Una orden incierta necesita reconciliación antes de otro intento.

</details>

<details>
<summary><strong>Explorar recomendaciones opt-in entre productos</strong></summary>

`getuser network` muestra participación, recomendaciones y contadores medidos. Un anfitrión declara dónde podría aparecer una recomendación, como un estado vacío. Ambos productos deben consentir antes de activarse. El anfitrión también debe integrar el [SDK web](https://github.com/polymerix-labs/getuser-web) para mostrarla.

Los emparejamientos son propuestas. Cualquiera de las partes puede rechazar o suspender una recomendación. Los placements patrocinados están etiquetados, y la atribución usa claves de referencia opacas en lugar de pasar identidades de usuarios entre productos.

</details>

<details>
<summary><strong>Usar la CLI en scripts o en un proyecto existente</strong></summary>

```sh
getuser validate              # Comprobación local; config inválida sale con 2
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

En los comandos soportados, `--json` escribe datos en stdout. **No** es un dry run. Para `getuser validate --json`, revisa el array `errors` devuelto. Usa `NO_COLOR=1` para logs planos.

`getuser pause --run <run-id>` apunta a un run; `getuser resume` reanuda el proyecto. Pausar no retira posts publicados ni revierte cargos.

</details>

## Ayuda

| Lo que ves | Qué probar |
| --- | --- |
| Falta `threads` o la ayuda empieza con `plan` | Comprueba `npm ls -g getuser-cli --depth=0`, luego `npm install -g getuser-cli@latest`. El paquete `0.10.1` reporta un número antiguo con `--version`. |
| `getuser` solo ofrece `serve` y `migrate` | Tu shell encontró el servidor Python. Ejecuta `npx getuser-cli@latest --help` o desactiva el entorno Python. |
| Sin remote de Git | `getuser onboard --url https://example.com` con la URL pública de tu proyecto. |
| Aún sin conversaciones | Revisa `getuser product` y luego `getuser discover` para el último escaneo. Comprueba el acceso a fuentes con `getuser connections`. |
| `Could not reach Getuser` | Ayuda y validación funcionan en local. Sesión, descubrimiento e informes requieren el servicio. `GETUSER_API` apunta a `https://api.getuser.io` por defecto; usa solo un endpoint al que confíes tu token. |

## Pruébalo con la funcionalidad que acabas de entregar

Elige una pregunta que tu funcionalidad responda. Ejecuta `getuser` en el proyecto y luego `getuser discover`. Si las palabras que usa la gente son mejores que las de tu README, empieza por ahí.

[Conseguir la CLI](https://www.npmjs.com/package/getuser-cli) · [Guías de canales](channels/README.md) · [SDK web](https://github.com/polymerix-labs/getuser-web#readme) · [Contribuir](../CONTRIBUTING.md) · [Reportar un issue](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
