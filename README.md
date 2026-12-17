# Bitácora de Gym (Gymbros) — Omar, Edson & Edgar

Versión para GitHub Pages: un solo archivo `index.html` (front) + `data.json` y `logs/*.json` (almacenamiento), en la misma carpeta del repo.

## Cómo funciona el guardado

No hay backend externo. El propio `index.html` lee y escribe `data.json` y `logs/<persona>.json` **dentro de este mismo repo** usando la API de contenidos de GitHub (`api.github.com/repos/.../contents/data.json`). Es decir, cada vez que marcas un ejercicio o escribes un peso, la app hace un commit automático al archivo de esa persona (`logs/omar.json`, etc.).

## Pasos para dejarlo funcionando (configuración única, sin que cada quien haga nada)

1. **Sube ambos archivos** (`index.html` y `data.json`) a la raíz del repo.
2. **Edita las líneas de configuración** al inicio del `<script>` en `index.html`:
   ```js
   const GH_OWNER  = "omarhdezalvares";
   const GH_REPO   = "gym-tracker";
   const GH_BRANCH = "main";
   const GH_PATH   = "data.json";
   const HARDCODED_TOKEN = "";  // <- pega aquí tu GitHub Personal Access Token
   ```
3. **Crea un GitHub Personal Access Token** (fine-grained):
   - GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
   - Repository access: **solo este repo** (`gym-tracker`).
   - Permissions → Contents: **Read and write**. Nada más.
   - Genera y copia el token.
4. **Pega el token** en `HARDCODED_TOKEN` (línea señalada arriba) y sube el archivo.
5. **Activa GitHub Pages**: Settings → Pages → Source: "Deploy from a branch" → rama `main`, carpeta `/root`.
6. Listo — cada quien entra con su usuario (`omar`, `edson` o `edgar`, contraseña `gymBros$1`; se cambian en `USERS` dentro de `index.html`) y ve solo su rutina. Indicadores, gráficas y calendario muestran a los tres; Edgar no cuenta en "Asistencia del año" (`EXCLUDED_FROM_YEAR_ATTENDANCE`).

### ⚠️ Compromiso de seguridad de esta opción

Con el token embebido en `index.html`, **cualquiera que vea el código fuente de la página puede leer ese token y usarlo para escribir en tu repo** con los permisos que le diste. Se decidió así a propósito para evitar que cada persona configure algo en su navegador — mitigado por:

- Token **fine-grained**, limitado solo a este repo.
- Permiso **solo** de Contents (lectura/escritura), nada de administración ni otros repos.
- Si algo sale mal, puedes revocar el token en segundos desde GitHub → Settings → Developer settings, y generar uno nuevo.

Si más adelante prefieres quitar el token del código fuente, deja `HARDCODED_TOKEN = ""` y cada quien puede pegar el suyo con el botón 🔑 (sigue funcionando como respaldo, guardado solo en su navegador).


## Guardado confiable y actualizaciones

- **Cada cambio se apunta primero en el teléfono** (localStorage, clave `gym_pending_v1`) y luego se sube a GitHub. Si no hay señal, se cierra la app o falla el token, lo capturado no se pierde: el encabezado muestra *Sin guardar / Guardando… / Guardado* y, si falla, un aviso rojo con **Reintentar** (o 🔑 si falta el token). Se reintenta solo, al volver la señal y al abrir la app.
- **Los guardados van de uno en uno**, así ya no chocan entre sí aunque escribas rápido o cambies de día.
- **Escribir ya no pierde el cursor**: guardar solo actualiza el indicador del encabezado, ya no vuelve a dibujar toda la pantalla.
- **Al volver a la app** (o con el botón ↻) se releen los datos para ver lo que guardaron los demás.
- **Actualizaciones de la app**: al abrirla o volver a ella, compara su `APP_VERSION` con la publicada. Si cambió, se recarga sola; si estás escribiendo o hay algo sin subir, muestra *Hay una versión nueva · Actualizar*. **Cada vez que cambies `index.html`, sube `APP_VERSION`** (al inicio del `<script>`); si no, los teléfonos no se enteran del cambio.

## Sin señal y configurar teléfonos

- **Abre sin señal:** la app guarda una copia de lo último que leyó (clave `gym_cache_v1`) y `sw.js` guarda la app misma, así que en el gym sin señal abre con lo último y muestra *Sin señal*. Lo que captures se apunta en el teléfono y se sube solo al volver la señal.
- **🔑 Configurar teléfonos:** en un teléfono que ya tiene token, *Mandar link a otro teléfono* comparte un link con el token adentro (`#setup=...`). Al abrirlo en el otro teléfono queda listo para guardar, sin copiar el token a mano. Ese link da permiso de escritura al repo: mándalo solo por chat privado. Si la app está instalada en la pantalla de inicio y no toma el link, usa *Pegar link o token* dentro de la app.

## En el gym

- **Repetir / Subir peso:** si la vez pasada anotaste peso, aparece *Repetir 40 kg* (o *Subir a 42.5 kg* si llegaste al tope del rango). Un toque y queda.
- **Se marca solo:** al anotar la última serie, el ejercicio queda como hecho.
- **Descanso:** al anotar una serie arranca un temporizador abajo (90 s por defecto; −15/+15 cambian el tiempo y se recuerda). Suena y vibra al terminar.
- **Cardio y ejercicios por tiempo:** no piden kg y dicen *Min* en vez de *Reps*.
- **Terminar sesión:** aunque falte algún ejercicio, muestra el resumen (ejercicios, volumen = kg × reps, récords y comparación con tu sesión anterior del mismo día) y *Compartir en el grupo* manda una imagen a WhatsApp.
- **Récords:** 🏆 aparece cuando superas tu mejor peso en ese ejercicio; en Indicadores está la tarjeta *Récords personales*.
- **Los gymbros esta semana:** en Operativa se ve cuántos días lleva cada quien y su última rutina. En el calendario de Indicadores, toca un día para ver qué hizo cada quien.
- **Análisis del año 2026 (temporal):** tarjeta en Operativa e Indicadores que abre el análisis del equipo y de cada quien, escrito con los datos al 17 dic 2026. Desaparece sola después del 31 ene 2027 (`YEAR_REVIEW_UNTIL` en `index.html`).
- **Ordenar la rutina:** en *Editar rutina*, ▲▼ mueven cada ejercicio. La rutina sigue siendo la misma para los tres.

## ⚠️ Cosas a tener en cuenta

- **El token da acceso de escritura a tu repo.** Trátalo como una contraseña: no lo compartas fuera de este uso, y si lo pierdes o quieres revocarlo, bórralo desde GitHub → Settings → Developer settings.
- **Sin token, la app puede leer pero no guardar.** Verás un aviso claro (`⚠ No se pudo guardar...`) si falta configurarlo.
- **Concurrencia:** cada persona guarda sus sesiones en su propio archivo, así que no chocan entre sí. Si aun así hay conflicto de versión (`sha` desactualizado, p. ej. la misma persona desde dos dispositivos, o dos editando rutina/ranking), la app relee y reintenta automáticamente una vez.
- **Prueba local:** `python -m http.server 8420` y abrir `http://localhost:8420`; en localhost lee los archivos de la carpeta y no guarda nada.
- **El login es una cortina simple**, no seguridad real — cualquiera que vea el código fuente puede ver usuario/contraseña. El token de GitHub sí es lo que realmente protege la escritura de datos.
- Cada guardado genera un commit visible en el historial del repo — es normal, así es como persiste la información.

## Archivos

- `index.html` — toda la app (HTML + CSS + JS puro, sin frameworks ni build step).
- `data.json` — rutina + ranking (`routine`, `ranking`), compartidos.
- `logs/omar.json`, `logs/edson.json`, `logs/edgar.json` — historial de sesiones de cada persona (`logs`). No lo edites a mano mientras la app esté en uso; ella lo mantiene actualizado.
- `sw.js` — guarda la app en el teléfono para que abra sin señal (no guarda datos: esos van en localStorage).
- `backups/` — copias de seguridad de `data.json` tomadas antes de cambios grandes.

## Ranking

Pestaña **Ranking** en la barra inferior. Cada categoría tiene su propia tabla con el orden manual de las personas: ▲▼ para mover, ✕ para quitar y el selector inferior para agregar. El botón **⚙ Catálogos** administra las categorías y los nombres (libres); borrar un nombre lo quita de todas las categorías. Se guarda solo, en la clave `ranking` de `data.json`.
- `manifest.json`, `icon-152.png`, `icon-167.png`, `icon-180.png`, `icon-192.png`, `icon-512.png` — para que se pueda instalar como app (ver abajo).

## Instalarla como app en iPhone (PWA)

1. Sube también estos archivos nuevos a la raíz del repo: `manifest.json` y los 5 `icon-*.png`.
2. Abre el link de GitHub Pages en **Safari** (tiene que ser Safari, no Chrome, para que funcione el "Agregar a inicio").
3. Toca el botón de compartir (el cuadrito con la flecha hacia arriba) → **"Agregar a pantalla de inicio"**.
4. Aparecerá con su propio ícono (una mancuerna dorada) y, al abrirla, corre a pantalla completa sin la barra de Safari — se siente como una app normal, sin pasar por la App Store ni pagar la cuenta de desarrollador de Apple.

Repite el mismo paso en el iPhone de Edson.

## Alternativa (ya no usada): Google Apps Script

Si prefirieras un backend separado en vez de que el propio repo sea la base de datos, existe la opción de Google Apps Script + Google Sheets (como en `guardias-mama`). No se usó aquí porque pediste que todo viviera en un solo archivo + un JSON en la misma carpeta.
