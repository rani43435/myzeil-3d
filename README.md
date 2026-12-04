# MyZeil 3D

A walkable 3D version of **MyZeil**, the glass-vortex shopping centre on the Zeil in Frankfurt am Main. It is built from the centre's official floor plans.

**Live:** https://rani43435.github.io/myzeil-3d · **[Enter the virtual mall →](https://rani43435.github.io/myzeil-3d/mall.html)**

![The virtual mall](assets/unity-preview.jpg)

## Features
- **Real layout.** All levels (UG to 5.OG) come from the official centre-plan SVGs and the plan API, with shop units, atrium voids, escalators and the glass vortex roof.
- **Modelled in Blender.** The whole centre (shopfronts, signs, fitted interiors, escalators, the glass vortex) is a Blender model, loaded as a Draco-compressed glTF (`models/myzeil.glb`).
- **Live crowd.** Shoppers walk the floors according to the time in Frankfurt and the opening hours; shutters come down when a floor is closed.
- **Real escalators.** Walk onto any of the 21 escalators to ride between levels.
- **Shops link out.** Walk up to a storefront or click it: a side card opens with the shop and a link to the brand's own website.
- **Navigation.** Minimap, level buttons, shop search and "Take me there" pathfinding.
- **Floor explorer.** The landing page has a 3D stack of the levels with a searchable shop directory.

## Structure
```
index.html        landing page + floor explorer
mall.html         the walkable mall
models/           myzeil.glb (Blender model) + floor/ceiling textures
js/mall.js        mall logic: walk grid, escalators, crowd, shop cards, minimap
data/mall.json    layout data (walk areas, units, escalators) from the pipeline
css/site.css      landing styles
js/site.js        landing + floor explorer (three.js)
assets/           images, favicon, OG image
scripts/pipeline/ parse.py, build.py — official SVGs/plan → layout data used for the Blender model
```

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```
No build step is needed for the site.

## How the mall is made
1. `scripts/pipeline/parse.py` reads the official mapplic SVGs for each level and aligns them (svgelements, shapely, OpenCV); `build.py` merges them with the centre-plan JSON and shop links. Scale: 0.3 m per SVG unit, storey height 5.5 m.
2. Blender builds the mall from that data (slabs, shopfronts, signs, interiors, escalators, vortex roof) and exports FBX + materials.
3. The Blender scene is exported to `models/myzeil.glb`; `js/mall.js` draws it and uses `data/mall.json` for walking, escalators and shop links.

## Credits
Concept and development by **Rani Marjy**. Built with Blender and [three.js](https://threejs.org).

This is a portfolio concept and is **not affiliated with MyZeil or ECE**. Shop names, logos and trademarks belong to their owners. The floor-plan data is from the public centre map on myzeil.de, as of 2026.
