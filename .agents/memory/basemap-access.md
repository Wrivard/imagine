---
name: Basemap access requirements
description: Why older keyless CARTO tile examples should not be reused for this site's map.
---

Check current provider documentation before adopting a basemap, even when its public tile URLs respond successfully. CARTO's documentation checked on 2026-12-03 requires an API key for both raster and vector basemaps; anonymous raster requests carry an “API key required” watermark.

**Why:** Older examples imply CARTO's light tiles work without credentials. OpenFreeMap was selected instead so the private demonstration can show a clean real map without new map credentials.

**How to apply:** Recheck access requirements and preserve required attribution when changing map providers. Do not substitute an old anonymous CARTO URL merely because it returns an image.

References:
- https://github.com/CartoDB/basemap-styles
- https://openfreemap.org/quick_start/
