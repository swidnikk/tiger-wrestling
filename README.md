# AHS Tiger Wrestling simulator

A 3D folkstyle wrestling simulator for learning techniques and planning for JV tournaments.

- **Technique:** 12 moves in 3D. Turn a key detail off to see how the move gets countered.
- **Match:** wrestle a full match or a three-match bracket with high school scoring.
- **Scoring:** what every point is worth, with a 3D referee showing the hand signals.

Game plan is turned off for now. To bring it back, set `PLAN` to `true` in `src/app.js`.

## Try it

https://swidnikk.github.io/tiger-wrestling/

Every change to `main` is published there by `.github/workflows/pages.yml`.

## Run it on your computer

Open `index.html` in a browser. It needs an internet connection for three.js and the fonts.

## Change it

Edit the files in `src/`, then run `./build.sh` to rebuild `index.html`.

| File | What it holds |
| --- | --- |
| `src/head.html` | Page layout and styles |
| `src/engine.js` | Match rules, scoring and odds |
| `src/poses.js` | Body positions for each move |
| `src/moves.js` | Schools, wrestling styles and technique text |
| `src/view.js` | 3D wrestlers, mat and camera |
| `src/referee.js` | The referee and each hand signal |
| `src/app.js` | Buttons, matches and simulations |

The home team is always AHS Tigers. To change a school's colors, edit `SCHOOLS` in `src/moves.js`.

To change a technique's level, edit `LEVEL` in `src/moves.js`.

To show the feedback buttons, set `FEEDBACK_URL` in `src/app.js` to your form's link.

Run `node test/balance.js` after changing odds. Two equal wrestlers should each win about half the time.

## Good to know

- Odds are tuned by hand, not taken from real match data.
- School colors come from public listings, and the singlets are a best guess.
- Wrestling styles are invented and say nothing about any real team or athlete.
- Fan-made. Not an official site of AHS or any other school.
