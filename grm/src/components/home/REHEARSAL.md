# HeroDemo rehearsal

- Gold copied: `fade-crop` (framing) + `table-edit` / `hero-demo` (type-in-place, button state change).
- Story: focus Name → type "Ada Okafor" (README heading follows each key) → toggle Rust (badge opens its slot) → Copy markdown rolls to Copied. Plays once on view; poster = finished state.
- Wide 1080×600 and a separate compact design 358×340 (labels and README header dropped so heading + badges stay in clear view).
- `film.mjs --gate` passes at 1280 and 390. Dark poster checked.
- Not checked: Safari/Firefox rendering, slow network (badges are live shields.io images and may pop in late), reduced-motion on the page-level framer-motion animations.
