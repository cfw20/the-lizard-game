# The Lizard Game

A first-person browser game. Walk a dark forest, catch lizards with a net or a gentle capture shooter, care for them, and grow the biggest lizard zoo and lizard house you can.

The game is plain HTML, CSS, and JavaScript, drawn with Three.js and bundled with Vite.

## Play

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Controls

- Click the forest to look around
- WASD to walk, Shift to sprint, arrow keys to look, Space to jump
- 1 net, 2 capture shooter, 3 star net, E or click to catch
- L flashlight
- C collection, K care, B shop, G bag, P areas, M make a lizard, H how to play
- N use a hint
- Home returns to the start screen and keeps the save
- On a phone or iPad, use the on-screen stick, look pad, Jump, Catch, Net, Shooter, Star net, Collection, Care, Shop, Bag, Areas, and Home buttons

## Species

The forest starts with 100 wild species, mostly real lizards and some made-up ones. They are spread across five areas: Dark Grove, Mossy Creek, Rocky Ridge, Moonlit Canopy, and Fern Hollow. The ground is thick with grass. Fallen logs block the path until you jump over them. Most lizards stay on the ground or in trees. Only rare flying dragons and flying geckos spread their rib membranes and glide from one tree to another, and they can still be caught. Catch every species in the current set and 100 more arrive. You can also invent your own species. Caught lizards have a strength, and the bag holds the ones you choose to carry. After 10 catches, the star net can make one gentle unlimited-range capture.

## Tests

```bash
npm test
```
