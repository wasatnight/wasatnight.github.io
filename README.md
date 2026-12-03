# Ivan Solano Diaz — Portfolio

Static bilingual portfolio published at https://wasatnight.github.io/.

## Run locally

Open `index.html`, or serve this folder with a local web server, for example `python -m http.server 8080`. No build step or external runtime dependencies are required.

## Design and content

The full-screen original landscape portrait is paired with an editorial serif title, charcoal surfaces and cream/sand accents. The portrait file is unchanged; colour treatment, entrance animations and the camera drift are applied through CSS. Desktop scrolling adds parallax. The motion control and the system reduced-motion preference stop automatic animation.

The December 2026 catalogue includes 22 entries: 7 software projects, 4 websites, and 11 demos or public previews. All 22 catalogue entries have real interface previews. The twelve expanded website entries use static covers in a responsive editorial gallery. Category filters and accent-insensitive bilingual search work without network requests. With JavaScript disabled, all project entries remain available.

The catalogue includes API Sentinel, VoxTexto, FotoLista, Ordena, PDF de Bolsillo, SupportFlow AI, TrackBet, CiberPráctico, Grupo SI, Radiestesia Molecular Integral, Software Solutions, Vidita de Gatitos, Nono Café, Cafébre Oaxaca, Cafeto Cacao, Tacos JAAS La Paloma, Guacamoles Mexican Bowls, Bitachera Taco Grill, Taquerías El Chino, Don Bara, Aluminio y Vidrio Carrusel, Casa Sierra Azul; the Wasatnight flyer and business cards are intentionally excluded from the catalogue, without deleting their hosted pages. Independent concepts are explicitly labelled; they are not presented as official client commissions. Private repositories are excluded. TrackBet remains in development and Tauri is not listed as implemented.

Technology groups cover web interfaces, APIs, data, desktop apps, local AI, media/documents, quality/delivery and design/publishing. Labels were checked against public repository manifests, READMEs and published source, plus the supplied stack information for earlier client websites. This is an inventory of tools used, not a proficiency score. VoxTexto now reflects Base/Small, Silero VAD and five export formats from its 0.9.0 documentation. See `projects-inventory.json` for catalogue details.

## Main files

- `index.html`: content, project cards, experience, tools, credentials and contact.
- `styles.css` and `script.js`: base responsive layout, English/Spanish switching, menu, print résumé and copy-email controls.
- `cinematic.css`, `bellanova.css` and `cinematic.js`: editorial styling and portrait motion.
- `project-demos.js`: visible-card playback, pause controls and reduced-motion support.
- `portfolio-update.css` and `portfolio-update.js`: expanded editorial project index, filters, bilingual search and technology presentation.
- `projects-inventory.json`: documented inventory for this update; the page is static and does not fetch it at runtime.
- `assets/demos/`: local GIFs and static fallback images.
- `assets/certificates/`: original certificate PDFs and preview images.
- `assets/ivan-solano-mountains-original.jpg`: original landscape portrait.

## Project previews

The twelve expanded website entries now have local, lazy-loaded cover images in `assets/previews/`. Ten covers reuse the author's real project captures from the public `software-solutions` repository (binary hashes checked against GitHub). Software Solutions and Casa Sierra Azul use fresh browser captures of their published source and assets. Covers link to the project, preserve the full screenshot without distortion, include bilingual alternative text, and remain static under reduced-motion preferences. Capture provenance and image dimensions are recorded in `projects-inventory.json`. No flyer or business-card entries are included.

VoxTexto uses the author's supplied GIF. PDF de Bolsillo uses the real demo GIF from its repository. Ordena, SupportFlow AI and TrackBet use animated sequences of the real screenshots in their repositories; the website sequences use captured views of the public sites. FotoLista uses its real interface screenshot. The generated sequences are presentations of screenshots, rather than continuous recordings of interaction.

Animated cards load as they enter the viewport, return to their static cover outside it and offer individual pause controls. Reduced-motion mode uses the static covers.

## Publish

GitHub Pages serves `main` from the repository root. Keep `.nojekyll`, `index.html`, all styles/scripts and the `assets/` folder together. A commit to `main` triggers the existing Pages deployment.

