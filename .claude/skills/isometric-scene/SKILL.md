---
name: isometric-scene
description: Build or extend animated isometric 3D scenes with Three.js in React (mines, factories, logistics, process flows). Use whenever the user asks for an isometric design, a new unit, building or vehicle, data or feedback routes, or a storyboard scene, even if they do not say "Three.js".
---

# Animated isometric scenes

Reference implementation: `src/three/build.js`. Read it before changing the scene, and reuse its helpers so the style stays consistent.

## Look
- `OrthographicCamera`, azimuth 45°, offset (120·sin, 98, 120·cos). Perspective cameras lose the isometric feel.
- One warm directional sun with soft shadows plus a hemisphere light. Shadows are what make objects sit on the ground.
- `MeshStandardMaterial` with `flatShading`, cached by color through `mat()`.
- Palette: machinery `#f2a81d`, dark parts `#26262a`, walls `#d9ccb0`, roofs `#b8462f`, ore `#5a3320`, data `#27f5e6`, feedback `#ff9d2e`, alarm `#ff3b2f`. Neon is reserved for data, so the smart layer reads at a glance.
- Terrain: subdivided plane with a `height(x,z)` function and vertex colors. Terraces are rounded steps; keep a smooth ramp under roads.

## Building a model
Compose primitives in a group: `box(parent,w,h,d,color,x,y,z)`, `cyl(parent,rTop,rBottom,h,color,x,y,z)`, `grp(parent,x,y,z)`. Give each model one recognizable prop (flask for a lab, piles for storage, fence for explosives). Give moving parts their own group with the pivot at the joint.

## Motion
- Vehicles follow a `CatmullRomCurve3`: `lookAt` a point slightly ahead, ease speed down near stops, spin wheels by distance / radius.
- Machines use eased keyframes over one cycle (dig, lift, swing, dump, return).
- Particles (dust, smoke, spill) come from a fixed pool via `puffs()`. Do not allocate inside the frame loop.
- Multiply movement by `dt` so speed does not depend on frame rate.

## Data and feedback routes
Route along the ground (sample `height` along a polyline, lift by 0.45). Data: cyan with moving cubes. Feedback: orange with cones pointing toward the unit that must act, offset sideways so the two never overlap.

## Adding a unit
1. Add a row to `src/data/stations.js`: `[name,0,0,kg,risk,clue,software,hardware,phase]`.
2. Add its `[x,z]` at the same index in `Q` in `build.js`.
3. Add its model with `at(sc,index)`. Keep about 8 units of clearance from roads and neighbors.

## Adding a scenario
In `src/data/story.js` add `C(title, [[unitIndex, evidence]], mismatch, [[unitIndex, action]])`. The camera, labels and routes follow automatically. Show evidence first, then the mismatch, then the feedback.

## Check before finishing
Run `npm run build`, then look at the scene in a browser: overlapping labels, routes crossing buildings and floating objects only show up visually. Label invented numbers as examples.
