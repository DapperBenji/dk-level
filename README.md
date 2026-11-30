# dk-level

Mark the Danish municipalities you have visited. Tap a municipality to score
it, tap the map background to change the mood, and save the image to share
your progress. Your progress is stored locally in the browser.

Live app: https://dapperbenji.github.io/dk-level-clean/

Inspired by the "travel level generator" apps following
「中国制霸生成器」by 卜卜口 (@itorr):

- https://lab.magiconch.com/china-ex/ — the original implementation
- https://tenpages.github.io/us-level/ — us-level / eu-level, the app this
  project is based on

The map itself is the committed `src/assets/dk.svg` artwork: 98
municipalities, a legend, region labels and the two frames for the
Copenhagen and Bornholm areas. It is parsed at runtime by `src/lib/map.ts`;
nothing else is map-specific.

## Levels

| Level | Danish | English | Points |
| ----- | ------------------ | --------------- | ------ |
| 5 | Boet her | Lived Here | 5 |
| 4 | Opholdt her | Stayed Here | 4 |
| 3 | Overnattet her | Visited Here | 3 |
| 2 | Besøgt her | Stopped Here | 2 |
| 1 | Passeret her | Passed Here | 1 |
| 0 (alt) | Ønsker at være her | Want to be Here | 0 |
| 0 | Har aldrig været her | Never Been Here | 0 |

## Development

```sh
npm install
npm run dev       # vite dev server
npm run build     # type-check + production build
npm run preview   # serve the production build
```

### Font

`src/assets/slice.woff` is a subset of [Nunito](https://fonts.google.com/specimen/Nunito)
covering exactly the characters used by the map and the UI — including æøåÆØÅ,
which the upstream slice font did not contain. The app inlines it as a data
URL so the exported PNG keeps the same typography. To regenerate after
changing labels:

```sh
npm run generate-font
```

## License

MIT — see [LICENSE](./LICENSE). dk-level derives from
[us-level](https://github.com/tenpages/us-level) (MIT, Copyright 2022
tenpages), which forked code from [china-ex](https://lab.magiconch.com/china-ex/)
by @itorr.
