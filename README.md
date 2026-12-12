# Open Silicon SG

Source for [opensilicon.sg](https://opensilicon.sg/), Singapore’s open silicon hub.

## Edit and preview

Page content lives in `content/`, colours in `design/`, and rendering and animation code in `src/`. The editing guide is `content/README.md`. To build the public source locally with Node.js:

```sh
node src/build.mjs
python3 -m http.server 8814 --directory out
```

Open `http://localhost:8814/site-preview.html`. Without the separately held production assets, this local preview uses system fonts and omits the two exhibit images. The `/ite3/` companion and its carousel also require a companion build.

## Playback checks

The opening gives each everyday object 15 seconds, followed by the open chip
and ending (65.4 seconds total). Fabrication runs for 30 seconds with the
current short captions; longer future captions extend their step automatically.

After building, run `node --test tests/*.test.mjs`. These checks cover
elapsed-time playback, pause/resume, offscreen and hidden-tab behaviour, and
reduced motion. Visually check both animation timelines, transitions and controls at desktop
and phone widths. The optional photograph comparison is disabled on the homepage.

In a production-shaped preview, the opening runs from `home-motion.js`.
The heavier `fab-motion.js` drawing loads as its stage approaches the viewport.
Check that the nine text steps remain readable with that request blocked.
The standalone source build keeps both drawings inline for local use.
Registration controls are omitted for past sessions at build time in Singapore.
Rebuild after the final day of an event to refresh the archive.

## Production builds

The Vercel project builds this repository. Production builds retrieve a pinned revision of the private production asset bundle, including the existing scoped `/ite3/` companion and its notices. They fail if the bundle, the font, a referenced image, the companion or the observability configuration is missing. The private bundle is not licensed under this repository's Apache licence.

The bundle is accessed with a read-only deploy key held as a Vercel secret. To release a changed companion or production asset, update the private bundle after checking its rights, test it, and update the revision pin in `scripts/vercel-build.mjs`. A local maintainer can test with `LOCAL_RELEASE_ASSETS` pointing to the private bundle checkout. Changes to the public source and asset pin should be reviewed before they reach the production branch.

## Licence

Open Silicon SG's original code is licensed under Apache License 2.0; see `LICENSE`. The vendored Anatomy kit under `src/kit/` has its own MIT licence. Third-party trademarks and assets are not covered by the Apache licence.

Pushes to `main` create production deployments; other branches create previews.
