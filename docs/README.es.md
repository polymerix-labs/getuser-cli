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
| Lanzando un proyecto open source | `getuser inbox` | Una pregunta concreta que puedes responder, con un borrador para revisar. |
| Operando un SaaS | `getuser learn` | Evidencia sobre qué fuentes llevan a la activación, con la [medición](#medir-la-activación) en marcha. |

<details>
<summary><strong>Cómo validar, sincronizar y cambiar tus reglas</strong></summary>

Revisa el archivo con `getuser validate` y `git diff -- getuser.yaml`.

| Opción | Qué cambia |
| --- | --- |
| `distribution.approval` | La revisión es el valor por defecto. `auto` puede publicar acciones gratuitas elegibles sin otra confirmación. |
| `distribution.budget.monthly` | El techo de gasto en EUR. Subirlo no financia tu monedero. |
| `distribution.test` | `true` solicita una comparación. Los destinos reales dependen de las capacidades de los canales y del acceso. |
| `distribution.history` | Da contexto sobre posts anteriores. Una URL no autoriza una cuenta. |
| `users.known` | Registra roles y problemas confirmados. Omites datos personales. |

Mantén las claves privadas fuera de Git. Gestiona las conexiones en la consola.

</details>

## La primera conversación

Acabas de entregar **"sincronización bidireccional de calendarios"**. Podrías pasar la noche escribiendo un post de lanzamiento. O encontrar esta pregunta:

> Mis clientes me reservan a la misma hora. ¿Puedo bloquear tiempo en ambos calendarios sin que ningún cliente vea para quién más trabajo?

El freelance no busca *sincronización bidireccional*. Intenta proteger una relación con un cliente.

`getuser inbox`

> Try sharing availability only. Create an event called “Private test” and check the second calendar as a guest. Can you see the title or the meeting link, or just “Busy”?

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

`getuser --url https://example.com`

Ejecuta `getuser` e inicia sesión en el navegador. Getuser lee los metadatos locales del proyecto, vincula la carpeta mediante `getuser.yaml` y muestra su comprensión de tu producto.

En la pregunta del perfil, **`y` confirma, `e` pausa para correcciones, Enter detiene**. Ejecuta `getuser` de nuevo para reanudar. Puedes omitir la conexión de canales por ahora.

```sh
getuser product       # Capacidades, limitaciones y afirmaciones sin verificar
getuser discover      # Último escaneo y señales recientes
getuser inbox --unread
```

Para nuestra herramienta de calendario, la distinción clave es si copia los detalles de la reunión o solo marca el tiempo como ocupado. Verifícalo antes de confiar en un borrador.

### 2. Dale el tiempo que realmente tienes

Abre el resumen diario con `getuser`.

### 3. Decide qué merece una respuesta

```sh
getuser inbox
getuser inbox --json
```

Revisa el destino, la cuenta y el contenido en la bandeja interactiva. Aprobar no demuestra la entrega.

## Medir la activación

Para la herramienta de calendario, la primera victoria es **un bloque ocupado sincronizado sin revelar datos privados**. Una reacción en un post no puede decirte si eso ocurrió. El [SDK web de Getuser](https://github.com/polymerix-labs/getuser-web#readme) te permite registrar ese momento.

```sh
getuser sdk       # Imprime la configuración del proyecto y verifica eventos
getuser learn         # Separa hallazgos medidos de hipótesis
getuser learn --json  # Incluye atribución por fuente
```

| Pregunta | Dónde mirar | Qué hacer con la respuesta |
| --- | --- | --- |
| ¿Alguien usó la funcionalidad? | `getuser sdk` → `getuser learn` | Comprueba que llegan eventos antes de interpretar la falta de activaciones. |
| ¿Qué frena la adopción? | `getuser inbox` → `getuser learn` | Busca objeciones repetidas. Una pregunta es una pista, no una tendencia. |

<details>
<summary><strong>Conectar una app web al resultado que te importa</strong></summary>

Instala el [SDK de navegador](https://www.npmjs.com/package/getuser-web) en tu app web. `getuser sdk` no edita tu código.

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
<summary><strong>Encontrar demanda y verificar la evidencia</strong></summary>

| Comando | Para |
| --- | --- |
| `getuser discover --live` | Ver llegar las señales. Un escaneo tranquilo solo describe las fuentes revisadas. |
| `getuser inbox --channel reddit` | Centrarse en las conversaciones de un canal. |
| `getuser learn` | Quién necesita el producto, por qué algunos no adoptan, qué llevó al uso y qué probar después. |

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

**Los placements de pago son actualmente un sandbox**, no una oferta de inventario real ni alcance garantizado. Un placement real exige un partner contratado y la aprobación separada de un importe máximo. Una reserva bloquea fondos; un borrador no es prueba de entrega. Una orden incierta necesita reconciliación antes de otro intento.

</details>

<details>
<summary><strong>Explorar recomendaciones opt-in entre productos</strong></summary>

Los emparejamientos son propuestas. Cualquiera de las partes puede rechazar o suspender una recomendación. Los placements patrocinados están etiquetados, y la atribución usa claves de referencia opacas en lugar de pasar identidades de usuarios entre productos.

</details>

<details>
<summary><strong>Usar la CLI en scripts o en un proyecto existente</strong></summary>

```sh
getuser validate              # Comprobación local; config inválida sale con 2
getuser --json
getuser inbox --json
```

En los comandos soportados, `--json` escribe datos en stdout. **No** es un dry run. Para `getuser validate --json`, revisa el array `errors` devuelto. Usa `NO_COLOR=1` para logs planos.

</details>

## Ayuda

| Lo que ves | Qué probar |
| --- | --- |
| `getuser` solo ofrece `serve` y `migrate` | Tu shell encontró el servidor Python. Ejecuta `npx getuser-cli@latest --help` o desactiva el entorno Python. |
| Sin remote de Git | `getuser --url https://example.com` con la URL pública de tu proyecto. |
| `Could not reach Getuser` | Ayuda y validación funcionan en local. Sesión, descubrimiento e informes requieren el servicio. `GETUSER_API` apunta a `https://api.getuser.io` por defecto; usa solo un endpoint al que confíes tu token. |

## Pruébalo con la funcionalidad que acabas de entregar

Elige una pregunta que tu funcionalidad responda. Ejecuta `getuser` en el proyecto y luego `getuser discover`. Si las palabras que usa la gente son mejores que las de tu README, empieza por ahí.

[Conseguir la CLI](https://www.npmjs.com/package/getuser-cli) · [Guías de canales](channels/README.md) · [SDK web](https://github.com/polymerix-labs/getuser-web#readme) · [Contribuir](../CONTRIBUTING.md) · [Reportar un issue](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
