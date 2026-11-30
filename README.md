# 🍍 PineappleOS Downloads

Web estática de descargas de imágenes ISO, publicada con GitHub Pages en
**https://directjx.github.io**.

## Estructura

| Archivo      | Qué contiene                                          |
| ------------ | ----------------------------------------------------- |
| `index.html` | Estructura de la página (inicio, descargas, docs, contacto) |
| `style.css`  | Estilos, modo oscuro y diseño para móvil              |
| `script.js`  | Buscador, tarjetas, estadísticas y menú móvil         |
| `isos.json`  | **Catálogo de ISOs** (aquí se añaden y editan)        |

## Añadir una ISO

Edita `isos.json` y añade un objeto a la lista:

```json
{
  "id": "mi-iso-2-0",
  "name": "Mi ISO",
  "version": "2.0",
  "description": "Descripción corta.",
  "emoji": "💿",
  "colors": ["#2f8f46", "#49b265"],
  "source": "release",
  "url": "https://github.com/DirectJX/directjx.github.io/releases/download/v2.0/mi-iso.iso",
  "size": "1.8 GB",
  "sha256": "pega-aqui-el-hash-sha256",
  "tags": ["linux", "estable"]
}
```

- `source`: `"release"` si la ISO está en las Releases de este repositorio, o
  `"official"` si es un enlace a la página oficial del proyecto.
- `size` y `sha256` pueden ser `null` mientras no los tengas; la tarjeta
  mostrará que están pendientes.
- `colors`: dos colores hexadecimales (`#rrggbb`) para el degradado de la tarjeta.

## Publicar una ISO propia

GitHub no admite archivos de más de 100 MB dentro del repositorio, así que las
ISOs se suben como **Releases**:

1. Ve a **Releases > Draft a new release**.
2. Crea una etiqueta (por ejemplo `v1.0`) y adjunta la ISO (hasta 2 GB por archivo).
3. Publica la release y copia el enlace directo de descarga del archivo.
4. Calcula el hash y pégalo en `isos.json`:
   - Linux: `sha256sum archivo.iso`
   - macOS: `shasum -a 256 archivo.iso`
   - Windows (PowerShell): `Get-FileHash archivo.iso -Algorithm SHA256`

## Probar la web en local

El catálogo se carga con `fetch`, así que no funciona abriendo `index.html`
directamente. Usa un servidor local:

```bash
python3 -m http.server 8000
```

Y abre http://localhost:8000.

## Aviso sobre imágenes de terceros

No alojes imágenes de software propietario (como Windows) sin permiso de su
titular. Para esos casos, usa `"source": "official"` y enlaza a la descarga
oficial.
