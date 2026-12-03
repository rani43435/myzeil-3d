# MyZeil 3D

A walkable 3D version of **MyZeil**, the glass-vortex shopping centre on the Zeil in Frankfurt am Main. It is built from the centre's official floor plans.

**Live:** https://rani43435.github.io/myzeil-3d · **[Enter the virtual mall →](https://rani43435.github.io/myzeil-3d/unity/)**

![The virtual mall](assets/unity-preview.jpg)

## Features
- **Real layout.** All levels (UG to 5.OG) come from the official centre-plan SVGs and the plan API, with shop units, atrium voids, escalators and the glass vortex roof.
- **Modelled in Blender, lit in Unity.** The whole centre is a Blender model, exported to Unity 6 (URP) with baked lighting from 413 ceiling lights, reflection probes and light probes.
- **People and furniture.** 217 shoppers, seating, planters and the Christmas tree are placed from the Blender scene.
- **Shops link out.** Look at a storefront and click to open that brand's own website.
- **Floor explorer.** The landing page has a 3D stack of the levels with a searchable shop directory.

## Structure
```
index.html        landing page + floor explorer
unity/            Unity WebGL build of the virtual mall
mall.html         redirect to unity/ (old link)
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
3. The Unity project (`~/Unity Projects/MyZeil 3D`, not in this repo) has an editor script, `MyZeilBuilder`, that rebuilds the scene from the export, bakes the lighting and builds WebGL into `unity/`.

## Credits
Concept and development by **Rani Marjy**. Built with Blender, Unity and [three.js](https://threejs.org).

This is a portfolio concept and is **not affiliated with MyZeil or ECE**. Shop names, logos and trademarks belong to their owners. The floor-plan data is from the public centre map on myzeil.de, as of 2026.
