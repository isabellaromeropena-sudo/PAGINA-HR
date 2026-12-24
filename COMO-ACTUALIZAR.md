# Panel de administrador

Entra a **tudominio.com/#admin** (por ejemplo `https://www.tudominio.com/#admin`). El panel no aparece en el menú, así que los clientes no lo ven.

## La primera vez: crear la clave de GitHub

1. En GitHub toca tu foto (arriba a la derecha) → **Settings** → **Developer settings** (al final del menú) → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Ponle un nombre ("Panel óptica") y una fecha de vencimiento (por ejemplo, un año).
3. En **Repository access** elige **Only select repositories** y escoge el repositorio de la página.
4. En **Permissions → Repository permissions**, busca **Contents** y ponlo en **Read and write**.
5. Toca **Generate token** y copia la clave (empieza por `github_pat_`). Guárdala en un lugar seguro: GitHub no te la vuelve a mostrar.
6. En el panel escribe tu usuario de GitHub, el nombre del repositorio, la rama (normalmente `main`) y pega la clave.

La clave queda guardada en ese navegador. En un computador prestado, toca **Salir** al terminar. Cuando la clave venza, crea otra igual.

## Qué puedes hacer

- **Monturas**: marcar como **Vendida** (desaparece de la página y queda en la pestaña «Vendidas»), cambiar el precio en la casilla, **Editar** los datos o las fotos, **Volver a publicar** una vendida si llega otra vez, y agregar una **Nueva montura** con su foto de frente y de lado (tómalas sobre fondo blanco; el panel las reduce solo).
- **Lentes y precios**: cambiar nombres y rangos de precio, agregar tipos de lente o adicionales nuevos.
- **Datos de la óptica**: WhatsApp, dirección, horario (con mañana y tarde), redes, historia.

Nada cambia en la página hasta que tocas **Publicar cambios**. Después de publicar, la página se actualiza para todos en 1 o 2 minutos.

## Archivos (por si algún día hay que revisarlos)

- `monturas.json`: el catálogo. Las vendidas tienen `"vendida": true`.
- `sitio.json`: datos de la óptica, lentes y precios.
- `img/monturas/`: las fotos (cada una en tamaño normal y grande, `-g`).
