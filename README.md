# LaFayette Square

A pixel art scene of LaFayette Square in LaGrange, Georgia, living through its whole calendar. It opens on today's date. Leave it running, or look around.

**[Step onto the square](https://roberjo.github.io/lafayette-square/)**

![The square on a December night](docs/christmas.png)

| The Fourth of July | St. Patrick's Day |
|---|---|
| ![Fireworks over the square](docs/july4.png) | ![Tents, tables and a pipe band](docs/stpat.png) |
| **Halloween** | **Concert night at Sweetland** |
| ![Costumes and a pumpkin stack](docs/halloween.png) | ![Fans watching the show on a big screen](docs/sweetland.png) |

## The calendar

| When | What |
|---|---|
| Third Monday in January | Martin Luther King Jr. Day parade, then a gospel choir |
| March 17 and the days before | St. Patrick's Day festival: bands, tents, long tables, everyone in green |
| April | The car show, with hot rods parked down the street |
| Late April | Prom Night photos at the fountain |
| May | Friday Night on the Square: school band, folk, rock and food trucks |
| June | Concert Night at Sweetland |
| July 4 | Parade with Boy Scouts, Girl Scouts and a great many flags; fireworks at 9:30 pm |
| September | Strings on the Square |
| October | Paint the Square Pink, for Breast Cancer Awareness Month |
| October 31 and the days before | Costume parade and trick-or-treating |
| December | The Christmas parade, with the tree lighting at 5:40 pm |
| December 24 | Christmas Eve by candlelight. Stay up past 11 and watch the rooftops. |

Any other date is an ordinary day in season. Most occasions last a week or more around their date. The exact rules are in `src/year.js`.

A full day takes about 17 minutes, and then the calendar turns to the next occasion.

## The fountain

There are 48 coloured lamps under the water. The date picks the colours (red and green at Christmas, orange at Halloween, red, white and blue on the Fourth, and about twenty more), and the time picks the pattern, which changes every quarter hour. They show best after dark.

## Looking around

Click the date on the bar for the calendar, or type any date into it. The other buttons jump to a time of day. The camera wanders by itself: drag to look around, scroll or pinch to zoom, and tap a person to follow them and hear what's on their mind. Keys: arrows, `+` `-`, `C` wander, `D` calendar, `M` sound, space to pause.

You can link to a day: add `#july4`, `#eve` or `#2027-03-17` to the address.

## Running it

    npm install
    npm run dev     # http://localhost:5180
    npm run build   # one self-contained file: dist/index.html
    npm test        # plays every story and lives through every occasion (needs Google Chrome)

| File | What's in it |
|---|---|
| `src/year.js` | Every occasion: dates, colours, crowds, shows, clothes. Also the fountain's colours. |
| `src/clock.js` | How long each part of the day lasts, sky colours, when lights come on |
| `src/events.js` | The small moments, one short script each, and their captions |
| `src/parade.js` | Bands, floats, scouts, trucks and Santa. `buildParade` has the running orders. |
| `src/world.js` | People: where they walk, what they do, what they're thinking. Also traffic and the carriage. |
| `src/festival.js` | Food trucks, tents, show cars, the bands on stage, fireworks, the sleigh |
| `src/town.js`, `src/props.js`, `src/people.js` | The rest of the drawing. There are no image files. |
| `src/sound.js` | All the music and sound, made live |
| `src/render.js`, `src/lights.js` | Putting a frame together, the lighting, and the fountain's patterns |

## Notes

The fountain, museum, hotel, courthouse, Temple Beth-El and the steeple bells are drawn after real landmarks, but their positions are arranged for the picture. Simon & Pine Boutique and Tha Curry Man are named after real local businesses; the other shops and all the people are made up. Sweetland Amphitheatre is really at Boyd Park, so on concert nights the square watches on a big screen while its lights sweep the sky. LaGrange High's colours are checked; Troup and Callaway's are a guess (the `band(...)` calls in `buildParade`).

The tunes are in the public domain, except for four short ones written for this. Trees are drawn with [Codixel](https://github.com/mankidev/codixel) (MIT, see `vendor/`). Unofficial, and not affiliated with any place, school or business shown.
