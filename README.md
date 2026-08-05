# Mady Pilates

Plataforma de gestión + landing para Mady Pilates (estudio de Pilates Reformer): reservas online, portal del alumno, panel de profesora, panel administrador con métricas, automatizaciones (WhatsApp/email) y pagos online.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript, Tailwind CSS v4)
- [Prisma 7](https://www.prisma.io) + adapter `@prisma/adapter-mariadb` sobre MySQL
- Pensado para desplegarse en Hostinger (Business Web Hosting, Node.js App Manager)

## Requisitos

- Node.js 20+
- MySQL 8 (local: instalado en `C:\Program Files\MySQL\MySQL Server 8.4`)

## Puesta en marcha local

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Copiar el archivo de variables de entorno y completar valores si hace falta:

   ```bash
   cp .env.example .env
   ```

3. Arrancar la base de datos local (ver sección siguiente).

4. Aplicar el esquema y cargar los datos base:

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   Abrir [http://localhost:3000](http://localhost:3000).

## Base de datos local (MySQL)

El servidor MySQL local **no está instalado como servicio de Windows** (requiere permisos de administrador que no se usaron en la instalación). En su lugar, se arranca/para como proceso normal con estos scripts:

```bash
npm run db:start   # arranca MySQL en el puerto 3306
npm run db:stop    # lo detiene
npm run db:studio  # abre Prisma Studio (explorador visual de datos)
```

Datos de conexión local (ya cargados en `.env`):

- Base de datos: `mady_pilates`
- Usuario app: `mady_app`
- Host: `localhost:3306`

Los datos de MySQL viven fuera del repo, en `C:\Users\marcelo\AppData\Local\MadyPilatesMySQL\data`.

> Si en algún momento querés que MySQL arranque solo con Windows (como servicio), se puede registrar con `mysqld --install` desde una consola con permisos de administrador — no es necesario para desarrollar día a día.

## Autenticación

[Auth.js v5](https://authjs.dev) con credenciales (email + contraseña) y JWT. Tres roles: `ADMIN`, `PROFESOR`, `ALUMNO`.

- El registro público (`/registro`) siempre crea cuentas `ALUMNO`. Las cuentas de profesoras y administración se crean desde el panel admin (`/admin/profesoras`) — el registro público nunca las crea.
- `prisma/seed.ts` crea un usuario `ADMIN` con las credenciales de `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (definidas en `.env`). **Cambiá esa contraseña** apenas entres al panel admin la primera vez.
- Cada rol tiene su propia área protegida por `src/proxy.ts`: `/admin`, `/profesor`, `/mi-cuenta`. Entrar sin la sesión correcta redirige a `/login`.

## Motor de reservas

- Las clases recurrentes se definen como `ClassTemplate` (día de la semana + horario). `src/server/services/occurrences.ts` genera las instancias concretas (`ClassOccurrence`) para un rango de fechas — el seed genera las próximas 3 semanas, y un cron semanal mantiene esa ventana llena de ahí en más.
- Todos los horarios se cargan y se muestran en hora de **Buenos Aires** (`src/lib/timezone.ts`), independientemente del timezone del servidor (importante para Hostinger, que puede correr en UTC).
- Reservar, cancelar, reprogramar y lista de espera están en `src/server/services/booking.ts`. La lista de espera promueve automáticamente al primer anotado cuando se libera un cupo, con 2 horas para confirmar (con aviso real por email — ver Automatizaciones).
- El wizard público de reserva (`/reservar`) permite reservar sin cuenta previa: crea la cuenta (rol `ALUMNO`) al confirmar. Los pasos con una sola opción disponible (disciplina/profesora/sede) se saltean automáticamente.

## Portal del alumno

`/mi-cuenta` tiene su propio layout con sub-navegación (Resumen, Historial, Mi plan, Mi perfil) y un único chequeo de sesión compartido por todas las subpáginas.

- **Planes**: viven en la tabla `Plan` (sembrados en `prisma/seed.ts`), no como contenido estático — la landing, `/mi-cuenta/plan` y `/admin/planes` leen y editan los mismos datos vía `src/server/services/membership.ts`.
- **Comprar/renovar plan**: pago online real con Mercado Pago cuando está configurado (ver Pagos online); si no, deriva a WhatsApp — nunca un botón roto.
- **Sesiones huérfanas**: como la sesión es JWT (no se valida contra la base en cada request), si un usuario se borra de la base su cookie de sesión seguiría siendo "válida". `src/lib/auth-helpers.ts#getValidatedSession` chequea que el usuario siga existiendo antes de confiar en la sesión — usarla (en vez de `auth()` a secas) en cualquier página que decida redirigir según haya o no sesión, para no reintroducir un loop de redirects.

## Panel de profesora

`/profesor` muestra la agenda propia (solo sus clases, filtradas por `teacherId`) con dos secciones: clases pasadas con reservas sin asistencia cargada ("pendientes de marcar asistencia") y la agenda de los próximos 14 días. Cada clase abre `/profesor/clase/[occurrenceId]` con la lista de alumnas confirmadas y un selector de asistencia (Asistió/Ausente/Canceló/Reprogramó) + observaciones por alumna, en `src/server/services/attendance.ts`.

La asistencia es un registro separado de la reserva (`Attendance`, no `Booking.status`): una profesora puede marcar "Canceló" aunque la reserva en el sistema siga figurando confirmada (ej. la alumna avisó por teléfono en vez de cancelar desde la app). Es intencional — no mezcla "qué pasó en la clase" con "estado de la reserva".

## Panel administrador

`/admin` gestiona todo el negocio:

- **Resumen**: métricas operativas rápidas (alumnas/profesoras activas, clases hoy, reservas de la semana, lista de espera, membresías por vencer).
- **Métricas**: dashboard con gráficos de ingresos, altas de alumnas, demanda por profesora, ocupación, cancelación y asistencia — ver sección [Dashboard de métricas](#dashboard-de-métricas).
- **Calendario**: todas las clases (de todas las profesoras) de los próximos 14 días, con ocupación y cancelación puntual de una clase (`cancelOccurrence` en `src/server/services/occurrences.ts`) — cancela también las reservas confirmadas y vacía la lista de espera de esa clase.
- **Alumnas**: búsqueda, detalle (membresía, reservas), activar/desactivar cuenta.
- **Profesoras**: alta/edición, activar/desactivar. Una cuenta desactivada (`User.active = false`) no puede iniciar sesión, sin importar si ya tenía una sesión JWT abierta (`getValidatedSession` la corta).
- **Horarios**: alta/edición/desactivación de `ClassTemplate`. Crear o editar un horario dispara `generateOccurrences` para las próximas 3 semanas — no hace falta correr el seed de nuevo.
- **Planes**: alta/edición/activación — la landing y `/mi-cuenta/plan` reflejan los cambios al instante (misma tabla, sin caché manual).
- **Reservas**: listado con filtro por estado + exportación a CSV (`/admin/reservas/exportar`).

**Nota de robustez detectada en pruebas**: si el proceso de MySQL se reinicia mientras el servidor Node sigue corriendo, el pool de conexiones de Prisma/MariaDB no se recupera solo (empieza a tirar `pool timeout` en todos los queries) — hace falta reiniciar el proceso de Next.js. En producción esto no debería pasar en operación normal, pero conviene tenerlo presente si Hostinger llega a reiniciar la base por mantenimiento (ver también la sección de Despliegue).

## Automatizaciones

Todo en `src/server/integrations/` (whatsapp, email) + `src/server/services/notifications.ts` (orquesta el envío) + `src/server/jobs/scheduler.ts` (cron, registrado una vez en `src/instrumentation.ts` al arrancar el proceso).

- **WhatsApp**: cliente real de WhatsApp Cloud API (Meta Graph API) en `src/server/integrations/whatsapp/client.ts` — nada de librerías no oficiales tipo whatsapp-web.js. **Requiere una cuenta de Meta Business verificada** (`WHATSAPP_PHONE_NUMBER_ID` / `WHATSAPP_ACCESS_TOKEN` en `.env`), que el estudio todavía no tiene. Mientras tanto, el sistema sigue funcionando: cada intento queda registrado como `SKIPPED_NOT_CONFIGURED` en vez de romper la reserva, y los links manuales de wa.me (los mismos que ya se usan en la landing) siguen siendo el canal real hoy.
- **Email**: SMTP real vía Nodemailer (`src/server/integrations/email/client.ts`), configurable con cualquier proveedor SMTP (Hostinger en producción). **Ya verificado funcionando de punta a punta** en esta sesión con una cuenta de prueba de Ethereal — confirmación de reserva, recordatorio de clase y el resto de las plantillas (`src/server/integrations/email/templates.ts`) se probaron con envíos reales. Para producción, solo hay que reemplazar `SMTP_*` en `.env` por las credenciales de Hostinger (hPanel > Emails).
- **NotificationLog**: cada intento de envío (WhatsApp o email) queda registrado con su resultado (`SENT` / `FAILED` / `SKIPPED_NOT_CONFIGURED`) — sirve tanto para no reenviar duplicados (recordatorios, vencimientos) como para poder auditar qué se mandó.
- **Aviso a la profesora**: la profesora dueña de la clase recibe un email aparte del de la alumna en los tres casos — reserva nueva (`TEACHER_NEW_BOOKING`, "tenés una nueva alumna anotada"), cancelación (`TEACHER_BOOKING_CANCELLED`, "se liberó un lugar") y reprogramación. En una reprogramación la reserva vieja se cierra y nace una nueva (posiblemente con otra profesora si la alumna cambió de horario a otra clase), así que ahí van **dos** avisos: a la profesora nueva que gana la alumna, y a la profesora vieja que la pierde (pueden ser la misma persona, si solo cambió de horario con la misma profesora, en cuyo caso recibe los dos emails). Así la agenda de cada profesora queda al día sin que tenga que entrar a revisar el panel. **Verificado en esta sesión** con reservas reales: reserva → cancelación → reserva → reprogramación, confirmando en la base que cada notificación quedó con el `bookingId` correcto.
- **Cron interno** (sin Redis/BullMQ — no hace falta a esta escala): recordatorios de clase 24hs y 2hs antes (cada 15 min), vencimiento de ofrecimientos de lista de espera (cada 15 min), avisos de membresía por vencer (diario), generación semanal de clases nuevas (domingos).

## Pagos online

Checkout Pro de Mercado Pago (`src/server/integrations/mercadopago/client.ts` + `src/server/services/payments.ts`) — el comprador paga en la página hospedada por Mercado Pago, nunca vemos ni tocamos datos de tarjeta.

- **Flujo**: `/mi-cuenta/plan` → "Pagar online" crea un `Payment` en estado `PENDING` + una preferencia de Checkout Pro → redirige a Mercado Pago. Mercado Pago confirma el pago vía webhook (`/api/webhooks/mercadopago`), **nunca** vía el redirect del navegador (alguien podría cerrar la pestaña antes de volver, o el redirect podría no llegar). El webhook activa o renueva la `Membership` correspondiente.
- **Renovar vs. comprar por primera vez** es el mismo camino: si ya existe una membresía activa/pausada de ese plan, se le extiende la fecha de vencimiento; si no, se crea una nueva.
- **Seguridad del webhook**: cada notificación se valida con `WebhookSignatureValidator` (HMAC-SHA256, incluido en el SDK oficial) contra `MERCADOPAGO_WEBHOOK_SECRET` antes de tocar la base — sin esto, cualquiera podría simular un "pago aprobado" y activar membresías gratis. **Verificado en esta sesión** con firmas reales generadas por el propio validador: una firma válida se acepta, una inválida se rechaza.
- **Idempotencia**: reprocesar la misma notificación (Mercado Pago puede reenviarlas) no duplica membresías ni pagos — verificado también en esta sesión.
- **Comprobantes**: `/mi-cuenta/plan/comprobante/[paymentId]` es una vista imprimible (Ctrl/Cmd+P → PDF) con los datos reales del pago.
- **Sin credenciales todavía**: el estudio no tiene cuenta de Mercado Pago. Mientras `MERCADOPAGO_ACCESS_TOKEN` no esté en `.env`, `/mi-cuenta/plan` sigue mostrando el botón de WhatsApp — no hay ningún botón que lleve a un error.

## Dashboard de métricas

`/admin/metricas` (`src/app/admin/metricas/page.tsx`) — panel de datos reales para el estudio, sin ningún número simulado: todo sale de consultas en vivo a MySQL (`src/server/services/metrics.ts`).

- **Ingresos por mes** (últimos 6 meses) y **por plan**: suma de `Payment` en estado `APPROVED`.
- **Alumnas nuevas por mes**: alta de usuarios con rol `ALUMNO`.
- **Profesoras con más demanda**: reservas confirmadas por profesora (top 4).
- **Ocupación** (ventana de 30 días), **tasa de cancelación** y **asistencia promedio**: se muestran como medidores (`Meter`) en vez de gráficos de línea, porque son una sola proporción contra un límite (0–100%), no una serie — la asistencia promedio no se muestra si todavía no hay registros de asistencia cargados (evita mostrar "0%" engañoso cuando en realidad es "sin datos").
- **Paleta de gráficos** (`src/lib/chart-theme.ts`): 4 colores categóricos derivados de la marca (violeta, dorado, verde azulado, terracota), con variante clara y oscura, validados con el script `validate_palette.js` del skill de data-viz — separación perceptual entre pares adyacentes, contraste mínimo 3:1, y franja de luminosidad correcta en ambos modos. Los dos pares que quedaron en la banda "aceptable con refuerzo" (no en la ideal) llevan además etiqueta de valor directa sobre la barra, no solo color.
- **Accesibilidad**: cada gráfico de tendencia tiene un desplegable "Ver como tabla" con los mismos datos en formato tabla — para lectores de pantalla y para cualquiera que prefiera los números exactos en vez de leerlos del gráfico.
- **Sin datos todavía**: si el estudio recién arranca y no hay pagos/reservas, las secciones muestran un mensaje ("Todavía no hay pagos aprobados", etc.) en vez de un gráfico vacío o roto.

## Seguridad, performance y SEO

- **Encabezados de seguridad** (`next.config.ts`): `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (bloquea cámara/micrófono/geolocalización, que la app no usa) y `Strict-Transport-Security` en producción. `form-action` incluye los dominios de Mercado Pago porque el checkout redirige el navegador ahí después de "Pagar online". `frame-src` incluye `google.com` porque la sección de ubicación embebe un mapa de Google Maps. `script-src`/`style-src` llevan `'unsafe-inline'` (sin nonces, para no forzar renderizado dinámico en toda la app) — **necesario**: sin `'unsafe-inline'` en `script-src`, Next.js no puede correr sus propios scripts de arranque y la hidratación de React se rompe por completo (la página se ve vacía, no solo sin animaciones — bug real detectado y corregido en esta sesión, junto con el bloqueo del iframe del mapa).
- **Límite de intentos** (`src/lib/rate-limit.ts`): en memoria de proceso (mismo criterio que node-cron in-process — sin Redis para esta escala), aplicado a login (por IP y por email, para frenar fuerza bruta), registro y la reserva de invitado (para frenar spam de altas de cuenta). **Verificado en esta sesión**: 8 intentos de login con contraseña incorrecta pasan normalmente, el 9° se bloquea con "Demasiados intentos" sin llegar a validar contra la base — visible tanto en la respuesta al navegador como en que el intento bloqueado no generó el log `CredentialsSignin` de Auth.js que sí generaron los 8 anteriores.
- **Defensa en profundidad en Server Actions**: cada acción de `/admin` y `/profesor` valida sesión + rol de forma independiente del layout que la contiene (no alcanza con estar en la página correcta — la acción en sí misma rechaza si no corresponde), así que no hay forma de invocar una mutación privilegiada aunque se conozca su endpoint interno.
- **`robots.txt` y `sitemap.xml`** (`src/app/robots.ts`, `src/app/sitemap.ts`): solo `/` y `/reservar` son indexables; `/admin`, `/profesor`, `/mi-cuenta`, `/login` y `/registro` están en `Disallow` **y** llevan `robots: { index: false }` en su metadata (dos capas, por si algún crawler ignora robots.txt).
- **Datos estructurados** (`src/components/landing/StructuredData.tsx`): JSON-LD tipo `ExerciseGym` con dirección, teléfono e Instagram — para que buscadores puedan mostrar un rich snippet de negocio local.
- **`SITE_URL`**: variable de entorno que usan robots/sitemap/JSON-LD para generar URLs absolutas — hay que setearla al dominio real antes de desplegar (ver `.env.example`).

## Estructura del proyecto

```
prisma/          Esquema de base de datos, migraciones y seed
src/app/         Rutas (App Router): landing, auth, reservar, mi-cuenta, profesor, admin, api
src/components/  Componentes de UI, organizados por área (ui, landing, booking, admin, profesor, alumno)
src/server/      Lógica de negocio: services, repositories, integrations (WhatsApp/email/pagos), jobs (cron)
src/lib/         Utilidades transversales (db, auth, validaciones)
```

## Despliegue en Hostinger

Pensado para el plan **Business Web Hosting** de Hostinger (incluye Node.js App Manager + MySQL). Los pasos exactos del panel (hPanel) pueden variar levemente según la versión de la interfaz — si algo no coincide, buscá la sección equivalente; la lógica de fondo no cambia.

### 1. Base de datos MySQL

1. hPanel → **Bases de datos** → **Bases de datos MySQL** → crear una base y un usuario dedicado (no uses el usuario root de MySQL para la app).
2. Anotá host, puerto (normalmente `localhost` desde el propio servidor), nombre de la base, usuario y contraseña — con eso arma el `DATABASE_URL`:
   ```
   mysql://usuario:password@localhost:3306/nombre_basededatos
   ```

### 2. Crear la app Node.js

1. hPanel → **Avanzado** → **Node.js** → **Crear aplicación**.
2. Versión de Node: 20 o superior (la misma que usás en desarrollo).
3. Modo de aplicación: **Production**.
4. Raíz de la aplicación: la carpeta donde subís el código (ej. `mady-pilates`).
5. URL de la aplicación: tu dominio (ej. `www.tudominio.com`).
6. **Archivo de arranque**: si el panel pide un archivo `.js` concreto (no un comando), apuntá a [`server.js`](server.js) — es un servidor mínimo que arranca Next.js en modo producción, incluido para este caso. Si en cambio tu panel permite configurar directamente un comando de arranque (`npm start`), preferí esa opción: corre `next start` sin intermediarios, que es la misma ruta de arranque ya probada en desarrollo.

### 3. Subir el código y las variables de entorno

1. Subí el código (Git, SFTP, o el administrador de archivos de hPanel) a la raíz de la aplicación. **No subas** `node_modules/`, `.next/`, ni tu `.env` local — `.gitignore` ya los excluye.
2. Cargá las variables de entorno reales. Según tu versión de hPanel, esto es un panel de "Environment variables" en la sección Node.js (preferible — no queda un archivo con secretos en el disco), o un archivo `.env` en la raíz de la app. Completá **todas** las de `.env.example`, como mínimo:
   - `DATABASE_URL` (paso 1)
   - `AUTH_URL` (tu dominio con `https://`) y `AUTH_SECRET` (generar uno nuevo para producción — nunca reuses el de desarrollo: `openssl rand -base64 32`)
   - `SITE_URL` (tu dominio, para `robots.txt`/`sitemap.xml`/JSON-LD)
   - `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (el primer usuario admin — cambiá la contraseña desde el panel admin apenas entres la primera vez)
   - SMTP real (hPanel → Emails → crear cuenta `no-reply@tudominio.com`, usar esos datos — no la cuenta Ethereal de pruebas)
   - WhatsApp Cloud API y Mercado Pago, si ya tenés esas cuentas listas (si no, la app sigue funcionando con los canales manuales de respaldo — ver secciones [Automatizaciones](#automatizaciones) y [Pagos online](#pagos-online))

### 4. Instalar, migrar y compilar

Desde la terminal SSH de Hostinger (hPanel → Avanzado → SSH Access) o la terminal que ofrezca la sección Node.js, parado en la raíz de la app:

```bash
npm install          # también corre "postinstall" (prisma generate)
npm run migrate:deploy
npm run build
```

La primera vez, además sembrá los datos base del estudio (disciplina, sede, horarios, planes, y el usuario admin si `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` están seteadas):

```bash
npx tsx prisma/seed.ts
```

### 5. Arrancar / reiniciar la app

Desde la sección Node.js de hPanel, usá el botón de **Restart** (o **Start**) de la aplicación — Hostinger la deja corriendo como proceso persistente (no serverless), lo cual es importante: los recordatorios automáticos y demás tareas programadas (`src/server/jobs/scheduler.ts`) corren dentro del mismo proceso y necesitan que siga vivo.

### 6. SSL

hPanel → **SSL** → activar el certificado gratuito (Let's Encrypt) para el dominio. Sin HTTPS, Auth.js no marca las cookies de sesión como `secure` correctamente y Mercado Pago no acepta URLs de retorno `http://`.

### 7. Verificación post-despliegue (smoke test)

Antes de avisarle al estudio que ya pueden usarla:

- [ ] La landing carga en el dominio real, con HTTPS y sin errores de consola.
- [ ] `https://tudominio.com/robots.txt` y `/sitemap.xml` responden y usan el dominio real (no `localhost`).
- [ ] Se puede hacer una reserva de invitado end-to-end (wizard completo) y aparece en `/admin/reservas`.
- [ ] Login de admin funciona con la contraseña real (no la del seed) — **cambiarla primero**.
- [ ] Los logs de la app muestran `[cron] jobs registrados` al arrancar (confirma que las tareas programadas están activas).
- [ ] Si WhatsApp/email/Mercado Pago ya están configurados: probar un envío real de cada uno (una reserva de prueba, cancelarla) antes de darlo por cerrado.

### Cómo actualizar (después del primer despliegue)

```bash
git pull                      # o resubir los archivos cambiados
npm install
npm run migrate:deploy        # aplica migraciones nuevas, si las hay
npm run build
```

Y reiniciar la app desde hPanel. Como el proceso es persistente, un simple restart alcanza — no hace falta recrear la aplicación Node.js de nuevo.

### Límite conocido

Si MySQL se reinicia en el servidor mientras la app sigue corriendo, el pool de conexiones de Prisma no se recupera solo (ver nota en [Panel administrador](#panel-administrador)) — hay que reiniciar la app Node desde hPanel. En operación normal de Hostinger esto no debería pasar, pero es lo primero a probar si la app empieza a tirar errores de conexión a la base sin motivo aparente.
