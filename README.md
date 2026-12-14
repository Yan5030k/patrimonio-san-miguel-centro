# Patrimonio Natural y Cultural de San Miguel Centro, El Salvador

**Sitio publicado en GitHub Pages:** https://yan5030k.github.io/patrimonio-san-miguel-centro/

Sitio web estático académico desarrollado para la asignatura de **Sociología (Parcial 3 — Diciembre 2026)**. Presenta el catálogo patrimonial de **San Miguel Centro** con fichas técnicas estandarizadas de 11 campos, códigos QR generados automáticamente por ficha, filtros de búsqueda, galería curatorial y visor directo de entregables por etapa.

## Estructura de archivos

```text
.
├── index.html                # Inicio: portada, contexto territorial, buscador y portales sensoriales
├── patrimonio-natural.html   # Ficha Técnica SMC-NAT-002 (Cuevas de Moncagua / Turicentro El Capulín)
├── patrimonio-cultural.html  # Ficha Técnica SMC-CUL-001 (Museo Regional de Oriente + galería curatorial)
├── hallazgos.html            # Hallazgos clave del trabajo de campo y bitácora ética
├── conservacion.html         # 5 acciones comunitarias y 2 propuestas concretas de conservación
├── fuentes.html              # Referencias APA consolidadas, licencias CC BY-NC 4.0 y equipo (6)
├── entregables.html          # Repositorio de las 6 etapas (visor PDF/Word, descarga y autoevaluación)
├── styles.css                # Identidad editorial multipágina, paletas por mundo y animaciones fluidas
├── app.js                    # QR, filtros, galería curatorial, desplegables y visor directo PDF/DOCX
├── README.md                 # Guía rápida de imágenes, entregables y publicación
├── entregables/              # Documentos por etapa (previsualizables en PDF/DOCX y descargables)
│   ├── etapa-1-inventario/
│   ├── etapa-2-diseno/
│   ├── etapa-3-campo/
│   ├── etapa-4-web/
│   ├── etapa-5-analisis/
│   └── etapa-6-cierre/
└── img/
    ├── cultural/             # Fotografías reales del Museo Regional de Oriente (ordenadas por contenido)
    ├── fondos/               # Fondos atmosféricos característicos de Cuevas de Moncagua y Museo Regional
    └── natural/              # Fotografías reales del Turicentro El Capulín (ya renombradas)
```

## Organización de fotografías en `img/`

### Ficha 1 — Patrimonio Natural (`img/natural/`)
Fotografías reales tomadas en trabajo de campo en el **Turicentro El Capulín / Cuevas de Moncagua** (ya renombradas por contenido):
- `img/natural/capulin-principal.jpg` — Vista panorámica de las piscinas naturales, pared rocosa, cueva y vegetación (se muestra en el portal de inicio y como foto principal de la ficha).
- `img/natural/capulin-1.jpg` — Formación rocosa estratificada, raíces colgantes y boca de la cueva con agua cristalina.
- `img/natural/capulin-2.jpg` — Entorno natural de agua cristalina turquesa, helechos y vegetación tropical asociada.
- `img/natural/capulin-3.jpg` y `img/natural/capulin-4.jpg` — Fotografías de respaldo adicionales del sitio.

### Ficha 2 — Patrimonio Cultural (`img/cultural/`)
Todas las fotografías tomadas en el **Museo Regional de Oriente** ya fueron organizadas y renombradas dentro de `img/cultural/`:
- `img/cultural/museo-principal.jpg` — Sala de Quelepa, vitrinas selladas, persianas y climatización.
- `img/cultural/museo-1.jpg` — Colección de cerámica prehispánica en vitrina con soportes acrílicos y cédulas.
- `img/cultural/museo-2.jpg` — Botellas antiguas de EMBOMISA y de «chibola», y Programa de Festejos Patronales de 1947.
- `img/cultural/museo-3.jpg` — Vista general de sala ordenada y recorrido de campo del equipo.
- `img/cultural/museo-equipo.jpg` y `img/cultural/museo-collage.jpg` — Evidencia fotográfica complementaria accesible en el desplegable de la ficha.
- `img/cultural/museo-04.jpg` a `img/cultural/museo-41.jpg` — Archivo fotográfico completo del museo debidamente respaldado y renombrado.

## Entregables vinculados por etapa (`entregables/`)

Cada entregable se previsualiza de forma directa en columna vertical dentro de `entregables.html` y cuenta con opción de descarga:

- **Etapa 1 (1.0 pts) — Inventario:** `entregables/etapa-1-inventario/fichas-y-diagrama.pdf`
- **Etapa 2 (1.5 pts) — Plantilla y diagrama:** `entregables/etapa-2-diseno/Etapa 2 - Plantilla de ficha tecnica y diagrama.pdf`
- **Etapa 3 (1.5 pts) — Bitácora y entrevistas:** `entregables/etapa-3-campo/BITÁCORA DE CAMPO.docx`
- **Etapa 4 (3.5 pts) — Sitio web publicado:** `https://yan5030k.github.io/patrimonio-san-miguel-centro/`
- **Etapa 5 (1.5 pts) — Análisis sociológicos individuales (orden alfabético):**
  - `entregables/etapa-5-analisis/ANALISIS SOCIOLOGICO-DILCIA.pdf`
  - `entregables/etapa-5-analisis/Genesis Moreira - Etapa 5 - Análisis sociológico.pdf`
  - `entregables/etapa-5-analisis/ANÁLISIS SOCIOLÓGICO-HELEN.pdf`
  - `entregables/etapa-5-analisis/Análisis sociológico-Jhoan.pdf`
  - `entregables/etapa-5-analisis/Etapa 5 - Individual - Josue.pdf`
  - `entregables/etapa-5-analisis/ANÁLISIS SOCIOLÓGICO-REINA.pdf`
- **Etapa 6 (1.0 pts) — Video de cierre y autoevaluación del equipo:** enlace de video + tabla de autoevaluación imprimible integrada en `entregables.html`

## Cómo visualizar o publicar el sitio

- **Vista local inmediata:** Abre `index.html` directamente con doble clic en cualquier navegador moderno (Chrome, Edge, Firefox o Safari).
- **GitHub Pages:** Sube esta carpeta a un repositorio de GitHub y activa **Settings → Pages → Deploy from a branch (`main` / root)**.
- **Netlify:** Arrastra y suelta la carpeta completa en [Netlify Drop](https://app.netlify.com/drop) para obtener una URL pública al instante; los códigos QR de cada ficha apuntarán automáticamente a tu URL publicada.
