# Imágenes de los libros de Tiki (página libros/)

Salen de los PDF finales de KDP (interior y cubierta), no de fotos ni de material de terceros.

- `<slug>/portada.webp` (720 px) y `portada-s.webp` (360 px): la cara delantera de la cubierta (se recorta del PDF de cubierta: la parte derecha, quitando 9 pt de sangrado).
- `<slug>/p01…p12.webp` (680 px, calidad 74): 12 páginas de muestra del interior, sin el sangrado. Páginas usadas:
  - futbol-mundial: 3, 4, 5, 6, 7, 8, 9, 20, 28, 37, 61, 68
  - navidad-futbolera: 4, 5, 6, 7, 15, 16, 31, 35, 43, 54, 62, 67
  - mega-libro: 4, 5, 6, 28, 30, 38, 50, 64, 70, 80, 87, 99
- `colorear/*.png`: dibujos en blanco y negro puro (umbral 140) a 900 px de lado mayor, recortados al dibujo. navidad-1/2/3 = páginas 54, 55 y 56 de la Navidad; mega-1/2/3 = páginas 6, 8 y 10 del Mega libro.
- `laberintos/l1-l3.png`: páginas 38, 39 y 41 del Mega libro a 150 ppp, solo las paredes del laberinto (sin el marco fino). Su tamaño y los huecos de entrada (izquierda) y salida (derecha) están en `LABS` de `libros.js`.
- `tiki.webp`: Tiki recortado de la portada de «Fútbol mundial».

Herramientas: `pdftoppm` (poppler) y Pillow/OpenCV. Si se cambia un libro, volver a sacar sus imágenes y regenerar con `bash tools/regenerar.sh`.
