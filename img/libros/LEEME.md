# Imágenes de la sección LIBROS (/libros/)

Salen de los PDF finales de KDP (interior y cubierta), no de fotos ni de material de terceros.

- `<slug>/portada.webp` (720 px), `portada-m.webp` (480 px) y `portada-s.webp` (360 px): la cara delantera de la cubierta (se recorta del PDF de cubierta: la parte derecha, quitando 9 pt de sangrado).
- `<slug>/p01…p12.webp` (680 px, calidad 74): 12 páginas de muestra del interior, sin el sangrado. Páginas usadas:
  - futbol-mundial: 3, 4, 5, 6, 7, 8, 9, 20, 28, 37, 61, 68
  - navidad-futbolera: 4, 5, 6, 7, 15, 16, 31, 35, 43, 54, 62, 67
  - mega-libro: 4, 5, 6, 28, 30, 38, 50, 64, 70, 80, 87, 99
  - cuaderno-de-repaso: 5, 6, 7, 8, 9, 19, 29, 40, 51, 62, 69, 84 · planificador-de-oposiciones: 5, 6, 8, 9, 10, 12, 16, 17, 18, 85, 86, 92 (páginas del PDF con portada delante)
  - refranes-de-toda-la-vida: 5, 6, 11, 15, 24, 32, 45, 49, 57, 58, 62, 78 · primera-comunion: 4, 5, 6, 7, 20, 33, 36, 44, 51, 62, 81, 92 (ídem)
  - la-ultima-croqueta: 4, 7, 9, 10, 15, 16, 17, 20, 38, 67, 80, 81 · a-que-te-gano: 3, 8, 9, 24, 28, 32, 36, 38, 54, 60, 86, 100 (páginas del interior)
  - podia-haber-sido-un-email y que-cenamos-hoy: provisionales, volver a sacarlas cuando los libros estén cerrados.
- `demo/*.webp`: personajes de los libros para las pruebas (`cr-` croqueta, `gn-` Leo y Nora, `em-` oficina, `ni-` Nieves).
- `colorear/*.png`: dibujos en blanco y negro puro (umbral 140) a 900 px de lado mayor, recortados al dibujo. navidad-1/2/3 = páginas 54, 55 y 56 de la Navidad; mega-1/2/3 = páginas 6, 8 y 10 del Mega libro.
- `laberintos/l1-l3.png`: páginas 38, 39 y 41 del Mega libro a 150 ppp, solo las paredes del laberinto (sin el marco fino). Su tamaño y los huecos de entrada (izquierda) y salida (derecha) están en `LABS` de `libros_demos.js`.
- `tiki.webp`: Tiki recortado de la portada de «Fútbol mundial».

Herramientas: `pdftoppm` (poppler) y Pillow/OpenCV. Si se cambia un libro, volver a sacar sus imágenes y regenerar con `bash tools/regenerar.sh`.
