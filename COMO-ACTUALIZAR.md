# Cómo actualizar el catálogo de monturas

El catálogo vive en dos lugares:

- `monturas.json`: la lista de monturas, una por línea.
- `img/monturas/`: las fotos.

## Cambiar un precio o marcar una montura como vendida

1. Abre `monturas.json` y busca la montura (por ejemplo `81696`).
2. Para cambiar el precio, edita el número de `"precio"` (sin puntos ni signo $).
3. Si se vendió, borra la línea completa de esa montura. Revisa que la línea anterior siga terminando en coma y que la última línea de la lista no tenga coma al final.
4. Sube el archivo a GitHub. La página se actualiza sola en uno o dos minutos.

## Agregar una montura nueva

1. Copia una línea existente y cambia sus datos:
   - `id`: uno que no exista, por ejemplo `"m500"`.
   - `marca`, `ref`, `color`.
   - `familias`: los colores para el filtro. Usa solo estos: Negro, Dorado, Gris y plateado, Rosado, Café y carey, Azul, Rojo y vino, Morado, Blanco y crema, Transparente, Multicolor.
   - `genero`: Mujer, Hombre, Unisex, Niña o Niño.
   - `material`: Acetato, Metálica, TR90, Titanio, Silicona…
   - `precio`.
   - `grupo`: marca y referencia en minúscula con guiones (por ejemplo `dyd-81696`). Los colores de un mismo modelo comparten grupo y salen juntos con bolitas de color.
   - `foto` y `lado`: las rutas de las fotos.
2. Cada foto va en dos tamaños dentro de `img/monturas/`:
   - `nombre-frente.jpg` (unos 700 px de ancho) y `nombre-frente-g.jpg` (unos 1600 px, la grande de la ficha).
   - Lo mismo para `-lado`.
   - Nombres en minúscula, sin espacios, sin tildes ni ñ.

Si son muchas monturas nuevas, es más fácil pasárselas a Claude con sus fotos y que te devuelva los archivos listos.
