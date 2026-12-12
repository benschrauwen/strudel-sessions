# Strudel × SuperSonic · Live sessions

Play four synthesized interpretations from the homepage, or open a cover to edit the score and synths while the music plays. Each studio has a scrolling track view and downloads for a self-contained HTML player, the rendered MP3 and the song's source kit.

| Track | Original artist | Studio |
| --- | --- | --- |
| Blue Beings | Tamuz Dekel | `/blue-beings/` |
| Les Grandes Marches | Moderat | `/les-grandes-marches/` |
| The Arrival | FaderX | `/the-arrival/` |
| Bleed the 303 | Akona & Nick Slater | `/bleed-the-303/` |

For the Moderat bass, jump to **Drop** and adjust **Bass reverb**. The reverb carries across notes and briefly ducks under the kick.

## Run locally

Use Node.js 22 or newer. The build uses only Node's built-in modules.

```sh
npm run dev
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Set `PORT` to choose another port. Run `npm run build` after edits and refresh the browser. The server reads the generated `dist/` directory.

`npm test` rebuilds the site, compiles every synth, checks scheduled events and verifies links and embedded downloads. Only build trusted song files. The build evaluates the scores as JavaScript.

## Deploy on Vercel

Import the Git repository into Vercel and select the directory containing `vercel.json` as the project root. The [project configuration](https://vercel.com/docs/project-configuration/vercel-json) selects the Other preset, runs `npm run build` and serves `dist/`. Leave Clean URLs off to preserve the HTML downloads. No environment variables or backend services are required.

With the Vercel CLI, run `vercel` here for a preview and `vercel --prod` to publish when ready.

## Edit the music

- `site/` contains the homepage template, player and styles. `scripts/songs.mjs` defines the order, routes and export names.
- In `songs/<slug>/`, edit `score.strudel` for the arrangement and `synths.js` for the instruments. The build regenerates the scrolling preview and both the hosted and standalone studios.
- The homepage and fallback player use `mix.mp3`. The MP3, waveform in `studio.html` and `source.zip` are snapshots of the last full export. After changing the music, render a fresh export with the song's source kit to update those snapshots.
- `vendor/` holds the browser runtime and compiler bundles. The studios load [SuperSonic](https://github.com/samaaron/supersonic) locally and use Web Audio. Start playback with a click. If live audio is unavailable, the rendered mix still plays.

To replace a song from a full export, put the matching `.html`, `.strudel`, `.mp3` and `-source.zip` files in one directory. The importer overwrites that studio's files, so save local edits first.

```sh
npm run import -- les-grandes-marches --from /path/to/outputs
npm test
```
