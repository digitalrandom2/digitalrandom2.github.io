# Digital Random website

The website at https://digitalrandom2.github.io/. The home page has a row of app covers that flip, and each app has its own page. Plain HTML, no dependencies.

| Path | What it is |
|---|---|
| `src/apps.js` | Every word about the apps |
| `src/covers.js`, `tools/covers.js` | The cover art, and the script that turns it into pictures |
| `src/site.css`, `src/site.js` | The look and the flip |
| `docs/` | The finished pages that GitHub Pages shows. Made by `build.js`, so do not edit them by hand |

## Change something

1. Change the files in `src/` on a new branch.
2. Run `node build.js`. `node build.js preview` makes all pages in one file, for a private look.
3. Run `node tools/check.js`. It opens every page at four screen sizes and needs Playwright.
4. Open a pull request. The site changes when it is merged into `main`.

## Controlled from AdHub

The **Website** page in AdHub, the owner's own program, shows or hides apps, downloads and ads. No change is needed here for that. Each page asks `https://adhub.digitalrandom.workers.dev/v1/site` and `follow()` in `src/site.js` applies the answer. `data-ref` marks everything that belongs to one app, and `data-when` marks what depends on its download.

`src/apps.js` holds what visitors see when AdHub does not answer. A new app needs an entry there, with its AdHub app ID in `adhub`, and a line in `PAGES` in `shared/site.js` of AdHub. Files that AdHub puts online are releases of this repository. Do not delete one that a page still uses.

## Good to know

- The [Pulse page](https://digitalrandom2.github.io/pulse-download/) lives in the `pulse-download` repository and keeps its address. Do not make a page named `pulse-download` here.
- This repository is public. Keep keys, private code and personal details out of it.
- The fonts have their own license, see `assets/OFL.txt`.

See the [changelog](CHANGELOG.md).

`data` in `src/apps.js` is what the privacy page says about each app. Check it against the app whenever a new version is released.
