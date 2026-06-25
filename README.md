# Jyotier Vithalani — Immersive Portfolio

A self-contained, scroll-driven portfolio inspired by the interaction language of the David Whyte Experience: layered scene travel, split-paper transitions, pointer-driven watercolor reveals, and press-and-hold case studies.

## Run locally

Open `index.html` directly, or run a local server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy on Vercel

1. Create a new GitHub repository.
2. Upload every file in this folder.
3. Import the repository into Vercel.
4. Leave the Framework Preset as **Other** and the Build Command empty.
5. Deploy.

## Main files

- `index.html` — content and semantic structure
- `styles.css` — layout, responsive design, and visual motion
- `app.js` — smooth scroll choreography, pointer reveal, long-press interactions, modal cases, and optional synthesized ambience
- `assets/*.svg` — original watercolor-inspired technology illustrations
- `Jyotier_Vithalani_Resume.pdf` — downloadable résumé

## Customization

Portfolio data used by the full-screen case views is stored in the `cases` object near the bottom of `app.js`. Social and repository links are in `index.html`.

This is an original clean-room implementation. It recreates interaction patterns rather than copying the reference site's proprietary source code, poetry, watercolor paintings, or brand assets.
