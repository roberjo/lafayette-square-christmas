# LaFayette Square, December

A pixel art scene of LaFayette Square in LaGrange, Georgia, living through one December day. Leave it running, or look around.

![The square at night](docs/night.png)

| Lunchtime | The parade |
|---|---|
| ![Noon](docs/noon.png) | ![Marching band and floats](docs/parade.png) |

A full day takes about 17 minutes. The tree lighting is at 5:40 pm, the parade starts at 6:00, and Santa rides at the very end of it. Something small happens every half minute or so. Stay up until midnight.

## Looking around

The camera wanders by itself. Drag to look around, scroll or pinch to zoom, and tap a person to follow them and hear what's on their mind. The bar at the bottom jumps to a time of day. Keys: arrows, `+` `-`, `C` wander, `M` sound, space to pause.

## Running it

    npm install
    npm run dev     # http://localhost:5180
    npm run build   # one self-contained file: dist/index.html
    npm test        # plays every event to its end, then a whole day (needs Google Chrome)

| File | What's in it |
|---|---|
| `src/clock.js` | How long each part of the day lasts, sky colours, when lights come on |
| `src/events.js` | The small moments, one short script each, and their captions |
| `src/parade.js` | Bands, floats, trucks and Santa. `buildParade` has the running order. |
| `src/world.js` | People: where they walk, what they do, what they're thinking. Also traffic and the carriage. |
| `src/town.js`, `src/props.js`, `src/people.js` | All the drawing. There are no image files. |
| `src/sound.js` | All the music and sound, made live. The carols are traditional and in the public domain. |
| `src/render.js`, `src/lights.js` | Putting a frame together, and the lighting |

## Notes

The fountain, museum, hotel, courthouse, Temple Beth-El and the steeple bells are drawn after real landmarks, but their positions are arranged for the picture. The shops and people are made up. LaGrange High's colours are checked; Troup and Callaway's are a guess (first lines of `band(...)` in `buildParade`).

Trees are drawn with [Codixel](https://github.com/mankidev/codixel) (MIT, see `vendor/`). Unofficial, and not affiliated with any place, school or business shown.
