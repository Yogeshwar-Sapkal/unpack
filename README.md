# Little Boxes, Big Room

A game for me to play and unwind.

A relaxing unpacking game about Ollie's life. This version has two rooms: age 6 and age 11.
No timer, no score, no way to fail.

## Play

Tap the box to take things out, then drag them where you like. Three things have a
favourite spot; once the box is empty they wiggle and show you which. When the room is
ready, press **Goodnight** to keep a picture of it in the Album.

Saying goodnight at age 6 opens age 11. There, Ollie also has seven **wishes** about where
things go. They change every day, and every set can be granted. A puzzle you haven't
finished waits for you; the Album can also give you different wishes.

## Run it on your computer

```sh
git clone https://github.com/Yogeshwar-Sapkal/unpack
cd unpack
git checkout claude/game-design
python3 -m http.server 8000      # on Windows: py -m http.server 8000
```

Open <http://localhost:8000>. Opening `index.html` as a file is not enough for offline mode.

## Try it on your Android phone over Wi-Fi

1. Put the phone and computer on the same Wi-Fi and keep the server running.
2. Find the computer's IP address (`ipconfig` on Windows, `ipconfig getifaddr en0` on a Mac,
   `hostname -I` on Linux).
3. On the phone, open `http://THAT-ADDRESS:8000`.

This is good for trying the touch controls. Offline mode and installing need HTTPS, so use
GitHub Pages for those.

## Host it free on GitHub Pages

1. On GitHub, open the repository, then **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, pick `claude/game-design`
   and `/ (root)`, then **Save**.
3. After a minute or two the game is at <https://yogeshwar-sapkal.github.io/unpack/>.

Free GitHub accounts can only use Pages on a public repository.

On the phone, open that address in Chrome, then use the **⋮** menu and **Add to Home screen**
or **Install app**. Open it once while online; after that it works without a connection.
The Album also offers **Add to home screen** once you have finished the room.

## Changing the game

Change `VERSION` in `sw.js` every time you change a file, or installed copies keep the old one.

| File | What is in it |
|---|---|
| `js/rules.js` | items, surfaces, snapping, sensible spots |
| `js/puzzle.js` | the daily wishes |
| `js/art.js` | all the drawings |
| `js/audio.js` | all the sounds and the melody |
| `js/game.js` | unpacking, dragging, saving, album |

The words used for the game's ideas are in `CONTEXT.md`.

## Automated check

Needs Node and Playwright (`npm install playwright && npx playwright install chromium`):

```sh
node tests/play.js      # plays both rooms
node tests/puzzle.js    # checks 3000 sets of wishes can be granted
```
