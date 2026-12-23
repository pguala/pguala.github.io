# Portfolio: manual de uso

Sitio estático para GitHub Pages. No hace falta instalar nada: se sube la carpeta tal cual.

Para probarlo en tu compu, abrí la carpeta con la extensión **Live Server** de VS Code. Con doble clic en `index.html` no se cargan el JSON ni las imágenes.

---

## 1. Imágenes de un proyecto (`img/<id>/`)

Cada proyecto tiene una carpeta con el mismo nombre que su `id` en el JSON. Dentro, los archivos se numeran:

```
img/la-realidad/
├── portada.webp   ← miniatura del índice y de la tira (opcional)
├── 01.webp
├── 02.jpg
├── 03.png
└── revista.pdf    ← un PDF llamado así se muestra como revista
```

- **Orden:** es el de los números. Si falta un número, los siguientes no aparecen. Usá `01, 02, 03...` sin saltear.
- **Formatos:** `.webp`, `.jpg`, `.jpeg`, `.png` o `.pdf`. Se pueden mezclar.
- **Portada:** si no existe `portada`, se usa la imagen `01`.
- **Revista:** si la carpeta tiene un PDF llamado `revista.pdf`, aparece primero en el proyecto, incrustada en un marco sutil, sin la barra del visor. Debajo hay un enlace para abrirla en otra pestaña.
- **Fondo blanco o transparente:** se detecta solo. Esas imágenes se funden con la página.
- **Peso:** exportá a unos 2000 px de ancho como máximo, idealmente menos de 500 KB.

## 2. Datos de cada proyecto (`proyectos.json`)

```json
{
  "id": "la-realidad",
  "titulo": "La realidad",
  "anio": 2025,
  "categoria": "Identidad",
  "descripcion": "Texto del proyecto.\nSegundo párrafo.",
  "video": "https://youtu.be/XXXXXXXXXXX",
  "detalles": {
    "02": { "pie": "Afiche, 50x70 cm" },
    "03": { "pie": "Detalle" },
  }
}
```

- **`id`**: nombre de la carpeta y del link (`#la-realidad`). En minúsculas, con guiones, sin tildes.
- **`descripcion`**: los saltos de línea se respetan.
- **`categoria`**: opcional. Aparece junto al año.
- **`video`**: opcional. Un link de YouTube o solo el ID. Puede ser una lista.
- **`detalles`**: ajustes para una imagen puntual, usando su número (`"02"`) o su nombre de archivo:
  - `"pie"`: texto chico debajo de la imagen.
  - `"ancho": 12`: la imagen ocupa una fila entera. Las demás se acomodan solas.
  - `"ajuste": "contener"`: muestra la imagen entera dentro de su espacio, sin recortarla.
- **Acomodo automático:** las imágenes forman filas que llenan todo el ancho, con su proporción original.

El orden de los proyectos en el sitio es el orden en que aparecen en el JSON.

## 3. Diseño (`style.css`, al principio)

- **`--acento`**: color de bloques, stickers y fondos.
- **`--acento-texto`**: versión más oscura del acento, para texto y botones. Hace falta porque el acento claro no se lee sobre blanco.
- **Contacto:** el correo y el Instagram están al principio de `app.js`, en `CONTACTO`. El botón "contacto" de la portada abre esa página.
- **`--s1` a `--s5`**: escala de espacios de toda la página. Subirlos separa más; bajarlos junta.

## 4. Imágenes sueltas (`img/`)

- **`halftone.svg`** (o `.webp`, `.png`): textura que se mezcla con el nombre de la portada.
- **`halftone.svg`** (o `.webp`, `.png`): además del título, se usa como un pedazo suelto que flota por la portada.
- **`papeles/01` y `papeles/02`**: los dos primeros papeles también flotan sueltos por la portada, además de estar en la pila.
- **`papeles/01.png`, `papeles/02.png`...**: pedazos de papel que se mezclan solo en la parte de abajo, entre las etiquetas.
- **`favicon.svg`**: ícono de la pestaña del navegador.

Si una de estas imágenes no existe, simplemente no se muestra.

## 5. Publicar en GitHub Pages

1. Subí todo el contenido de la carpeta al repositorio (no la carpeta en sí).
2. En el repositorio, entrá a **Settings → Pages** y elegí la rama principal como fuente.
3. Esperá un minuto y abrí la dirección que aparece.

Si un cambio no se ve, recargá la página a fondo (Ctrl+Shift+R o Cmd+Shift+R), porque el navegador guarda los archivos.

## Problemas comunes

- **Un proyecto no aparece:** revisá que la carpeta en `img/` tenga el mismo nombre que el `id`.
- **Faltan imágenes:** revisá que la numeración sea continua, sin saltos.
- **El PDF no se abre:** revisá la conexión, porque el visor se carga desde internet.
- **La animación del título no responde:** recargá la página a fondo.
