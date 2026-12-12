# DESIGN.md · Gestión Integral de Parcelas (web revisada)

Dirección «Verde vivo», decidida por Ivan el 8/12/2026. Logo nuevo (monograma «Mario Sotos») desde el 11/12/2026.
Norma de Ivan: nunca negro ni blanco puros.

## Color (tokens en `:root` de assets/css/estilo.css)
| Token | Valor | Papel |
|---|---|---|
| --verde | #0E3B1F | Principal: fondos oscuros, botón principal, titulares |
| --verde-2 | #1F5A33 | Superficies sobre verde (bandas plegables) |
| --verde-3 | #2C6B40 | Hover sobre verde |
| --lima | #C5EA6B | Acento: un punto por pieza (pegatina, botón sobre verde, pastillas) |
| --lima-2 | #E3F4B8 | Fondos suaves de aviso |
| --fondo | #F4F8EC | Fondo crema de la página |
| --blanco | #FCFEF7 | Crema claro: tarjetas y texto sobre verde (no es blanco puro) |
| --crema-logo | #ECEFD8 | Tarjeta del logo en la entrada |
| --tinta | #0E1A10 | Texto principal (no es negro puro) |
| --suave | #4A5A4C | Texto secundario |
| --sobre-verde | #D7E6CF | Texto secundario sobre verde |
| --linea | #D5E0C6 | Bordes y separadores |
Proporción aproximada: 55 crema, 30 verde, 10 lima.

## Tipografía
Bricolage Grotesque (400 texto, 700 destacados, 800 titulares). League Spartan solo dentro del logo.
Escala: --t-1 (portada), --t-2 (h2), --t-2b (titulares medianos), --t-h3, --t-3 (títulos de tarjeta), --t-lead, --t-texto 18px, --t-ui 16px (botones, menú), --t-peq 15px.

## Espaciado
Escala de 4 px. Secciones --sec; columnas --col; márgenes --gut; ancho máximo --max 1240px.

## Forma
Radios --r-xl 48, --r-l 36, --r-m 24, --r-s 14; pastilla 999px para controles y etiquetas de servicio. Sin sombras: bordes de 1px en --linea.

## Componentes
- Botón principal: verde con texto lima o crema; sobre verde, lima con texto verde. Contorno: borde 2px verde. 52px de alto.
- Pastillas de servicio: borde lima sobre verde.
- Desplegables (`details`): resumen con foto pequeña, título y frase; flecha que gira.
- Foco: contorno de 3px verde (lima sobre verde), inmediato.

## Imágenes
Solo fotos reales de los trabajos de Mario; la entrada usa la foto del árbol con el cielo de atardecer. Iconos de trazo propios, sin emojis.
