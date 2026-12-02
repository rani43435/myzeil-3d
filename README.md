# MyZeil 3D

A walkable 3D web version of **MyZeil**, the glass-vortex shopping centre on the Zeil in Frankfurt am Main. It was built from the centre's official floor plans.

**Live:** https://rani43435.github.io/myzeil-3d · **[Enter the virtual mall →](https://rani43435.github.io/myzeil-3d/mall.html)**

![Walkthrough](assets/walkthrough.jpg)

## Features
- **Real layout.** All 8 levels (UG to 5.OG) come from the official centre-plan SVGs and the plan API. Shop units, atrium voids, plazas and entrances are all included.
- **Real escalators.** There are 21 escalators, including the Expressway up to the top floor and a way back down. The glass vortex funnel runs through the atrium.
- **Shops link out.** Each storefront has its own sign, a door and a fitted interior. Each one links to that brand's own website.
- **Live crowd.** The number of shoppers follows the current time in Frankfurt and the centre's opening hours.
- **Navigation.** First-person walking, a minimap, shop search, and "Take me there" A* pathfinding.
- **Floor explorer.** The landing page has a 3D stack of the levels with a searchable shop directory.

## Structure
```
index.html        landing page
mall.html         full-screen walkable mall
css/              site.css, mall.css
js/               site.js (landing + floor explorer), mall.js (walkable mall)
data/mall.json    generated mall geometry + shops
assets/           images, favicon, OG image
scripts/pipeline/ parse.py, build.py — SVG/plan → mall.json
```

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
No build step is needed. three.js loads from a CDN through an import map.

## Data pipeline
`scripts/pipeline/parse.py` reads the official mapplic SVGs for each level. It uses svgelements, shapely and OpenCV to align the levels. Then `build.py` merges the result with the centre-plan JSON and the shop links, and writes `data/mall.json`. The scale is 0.3 m per SVG unit, with a storey height of 5.5 m.

## Unity edition (`/unity`)
The Blender model of the whole centre, exported to Unity 6 (URP) and built for WebGL:
- baked lighting from 413 area lights + emissive ceiling downlights, reflection and light probes
- 217 people, furniture and the Christmas tree placed from the Blender scene
- first-person walking (WASD / drag to look); click any storefront to open the brand's website

The Unity project lives outside this repo (`~/Unity Projects/MyZeil 3D`); its editor script `MyZeilBuilder` rebuilds the scene from the Blender export, bakes and builds WebGL.

## Credits
Concept and development by **Rani Marjy**. Built with [three.js](https://threejs.org).

This is a portfolio concept and is **not affiliated with MyZeil or ECE**. Shop names, logos and trademarks belong to their owners. The floor-plan data is from the public centre map on myzeil.de, as of 2026.
