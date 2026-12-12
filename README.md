# Strudel × SuperSonic · Live sessions

Play five arrangements live in the browser, or open a cover to edit the score and synths while the music plays. Each studio has a scrolling track view and controls for saving your edits.

| Track | Original artist | Studio |
| --- | --- | --- |
| Blue Beings | Tamuz Dekel | `/blue-beings/` |
| Les Grandes Marches | Moderat | `/les-grandes-marches/` |
| The Arrival | FaderX | `/the-arrival/` |
| Bleed the 303 | Akona & Nick Slater | `/bleed-the-303/` |
| Feeling Good | Hypaton & David Guetta | `/feeling-good/` |

For the Moderat bass, jump to **Drop** and adjust **Bass reverb**. The reverb carries across notes and briefly ducks under the kick.

In Feeling Good, the lead is a wordless synthesized baritone. Edit **fgvoice** to change its vowels, breath and vibrato. Jump to **Build 2** to hear the pulse continue through the impact halfway to the second drop.

## Run locally

Use Node.js 22 or newer. The build uses only Node's built-in modules.

```sh
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Set `PORT` to choose another port. Run `npm run build` after edits and refresh the browser. The server reads the generated `dist/` directory.

`npm test` rebuilds the site, compiles every synth, checks scheduled events and verifies that the homepage workers and studios produce the same synth definitions and note timings. Only build trusted song files. The build evaluates the scores as JavaScript.

## Deploy on Vercel

Use the directory containing `vercel.json` as the Vercel project root. The [project configuration](https://vercel.com/docs/project-configuration/vercel-json) selects the Other preset, runs `npm run build` and serves `dist/`. The site uses one directory per song. No environment variables or backend services are required.

With the Vercel CLI, run `vercel --target=preview` here for a preview and `vercel --prod` to publish when ready. Run `npm run check:site -- https://your-site.vercel.app` to verify a public deployment, including the audio engine and all score workers.

## Edit the music

- `site/` contains the homepage template, player and styles. `scripts/songs.mjs` defines the order, routes and export names.
- In `songs/<slug>/`, edit `score.strudel` for the arrangement and `synths.js` for the instruments. The build regenerates the live studio and scrolling track view.
- On the homepage, Play starts one Web Audio context. A worker evaluates the selected Strudel score and compiles the instruments. The player replaces the instruments and mixer when switching songs. Only the active session needs an audio engine.
- The seek bar uses the overview graphic in `studio.html`. The playhead follows the live synthesis clock. Bleed the 303 uses three short synthesized speech samples as instrument inputs.
- `vendor/` holds the browser runtime and compiler bundles. The homepage and studios load [SuperSonic](https://github.com/samaaron/supersonic) locally and use Web Audio. Start playback with a click. If the browser blocks AudioWorklet, SuperSonic generates short audio buffers live with the same WebAssembly processor.

Feeling Good is maintained directly in `songs/feeling-good/` and skipped by the importer. To replace a song from a studio export, put the matching `.html` and `.strudel` files in one directory. The importer keeps the web player controls and styles. Save other edits before importing.

```sh
npm run import -- les-grandes-marches --from /path/to/outputs
npm test
```
