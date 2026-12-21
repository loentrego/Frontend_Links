# LoEntrego · Links

Páginas sueltas que se comparten por enlace.

| Carpeta | Qué es | Estilo |
|---|---|---|
| `form comercio/` | Registro de comercio con el enlace de un solo uso que genera el panel admin. | Panel azul con beneficios y formulario en 3 bloques. Tema claro u oscuro automático. |
| `form repartidor/` | Registro de repartidor con el enlace de un solo uso. | El mismo diseño del registro de comercio, en 2 bloques: datos personales y acceso. Sin datos de vehículo; la zona la asigna el administrador. |
| `form admin/` | Registro de administrador con el enlace de un solo uso que genera el panel de sistema (cuenta técnica). | El mismo diseño, en 2 bloques: datos y acceso. Contraseña de mínimo 10 caracteres con letras y números y compromiso de reserva de los datos. |
| `links/` | Página de enlaces (para la bio de Instagram, etc.). | Perfil arriba (foto, @loentrego con sello, bio y "En ruta ahora"); pensada para los comercios (unir su comercio, cotizar y ver condiciones): los enlaces son paradas que el cometa recorre solo. Contacto por Instagram y Facebook. Una sola pantalla sin scroll. |
| `registro-comun.js` | Lo que comparten los tres formularios: token, API, validaciones, celular y contraseña. | — |
| `celebra.js` | La celebración al terminar el registro (la misma de la app: color desde el botón, confeti, acorde suave). Copia de `Frontend_AppWeb/Scripts/celebra.js`. | — |

## Formularios de registro

El panel admin (Enlaces) genera la URL con el token: `…/form comercio/?t=TOKEN`.

- Al abrir: `GET /api/registro/:token` → `{ valido, rol, vence }`. Si venció o ya se usó, el formulario se bloquea y lo explica.
- Al enviar: `POST /api/registro/:token` con los datos (ver el inicio de cada `Scripts-*.js`).
- En GitHub Pages o en local funcionan en **modo demostración**: validan todo y muestran el final, pero no crean ninguna cuenta.

## Página de enlaces



Para cambiar, agregar o quitar enlaces se editan solo las listas `PERFILES` y `REDES` al inicio de `links/script.js`.

Antes de publicar, revisa estos enlaces, que van de ejemplo:

- Instagram y Facebook (`@loentrego`)
- La reseña de Google (`g.page/r/loentrego/review`)
