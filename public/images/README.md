# Local High-Resolution Image Assets

Place your high-resolution image files (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, or `.tiff`) in this folder using the paths below and they will automatically appear across the site (or update the paths in `constants.ts`).

**Automatic Lossless Pipeline:**
- Every image placed here is automatically compressed **losslessly** on the server (negotiating lossless WebP/AVIF, max-effort PNG, or bit-exact JPEG metadata stripping — always keeping the smallest lossless file without reducing resolution or visual quality) and cached in memory and on disk.
- Existing images are automatically preloaded and decoded during the website loading screen so they appear instantly.
- Matching filenames with `.png`, `.webp`, `.jpeg`, `.avif`, or `.tiff` are automatically resolved even when a `.jpg` path is configured.

Drop your image files directly into `public/images/` using the matching 2-letter + number code shown on each tile (any format works: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, or `.tiff`, case-insensitive):

### Home (`HM`)
- `public/images/HM01.jpg` — Home: The Philosophy visual
- `public/images/HM02.jpg` — Home: Portfolio section background

### Leadership / About (`LD`)
- `public/images/LD01.jpg` — Founder & CEO (Sai Surakshith Keshava)
- `public/images/LD02.jpg` — Board of Directors (Ramaswamy. T)
- `public/images/LD03.jpg` — Board of Directors (Surekha Ramaswamy)

### Verticals (`VR`)
- `public/images/VR01.jpg` — Tassk Studios
- `public/images/VR02.jpg` — Tassk Events
- `public/images/VR03.jpg` — Tassk Labs
- `public/images/VR04.jpg` — Tassk Digital Innovations

### Portfolio Carousel (`PF`)
- `public/images/PF01.jpg` through `public/images/PF30.jpg` — 30 alternating slots: odd codes (`PF01`, `PF03`, ... `PF29`) are **Portrait (3:4)** and even codes (`PF02`, `PF04`, ... `PF30`) are **Landscape (3:2)**
