# Kaleidoscope Loom

A drawing tool for wallpaper-symmetry patterns. Draw a small motif in one square cell and it repeats live across the whole canvas under one of the 17 wallpaper symmetry groups, from p1 (translation only) to p6m (six-fold rotation with mirrors). Every stroke re-tiles the canvas on the same animation frame.

## Try it

Open `index.html` in a browser. There is no build step and no server. Drawing, palettes, all three modes, autosave, saved designs, PNG export, SVG export and GIF recording all work fully offline. GIF recording runs on gif.js 0.2.0, vendored at `vendor/gif.js` with its MIT license beside it; the worker source is inlined in the page so recording also works when the file is opened directly.

## What you can do

- **Pick a symmetry group.** The eight most common groups are shown first; "Show all 17 groups" reveals the rest.
- **Draw** with the pen, line, circle or dot tool. Undo, clear and randomize are one click away.
- **Switch modes.** *Motif* repeats what you draw. *Escher edges* (groups p1, p2 and p4) lets you shape a cell's edges so the tiles fit together like an Escher tessellation. *World* seeds a small living reaction-diffusion field from your motif and tiles it through the same symmetry.
- **Change the look.** Three palettes, plus Spin, Breathe and Hue animation.
- **Keep designs.** The current design autosaves, and you can save any design under a name, browse the saved ones and load or delete them. Both live in this browser only.
- **Export** PNG or SVG, or record a four-second looping GIF. GIF recording runs on the vendored gif.js, so it needs no network connection.

## How it works

Plain HTML, CSS and JavaScript on a 2D canvas. The one library is gif.js 0.2.0 (MIT), vendored at `vendor/gif.js` and used only for GIF recording. Each symmetry group is a set of affine transform matrices applied through `ctx.setTransform`. Canvas drawing, SVG export and World mode all use one helper, `forEachTileTransform()`, that walks the lattice and yields each tile's transform, so the picture and the vector export cannot drift apart. SVG's `matrix(a,b,c,d,e,f)` uses the same convention as canvas, so the numbers pass through unchanged.

World mode is a 96 by 96 Gray-Scott simulation with wraparound edges, stepped every frame and drawn into the tiling with `ctx.drawImage`. Spin, Breathe and Hue keep working on it because they act on the outer transform and filter. Escher edge strokes are stored in cell-normalized coordinates, so they rescale when the cell-size slider moves.

## Checking the symmetry maths

`verify/` tests each group's transforms by computation rather than by eye:

```
node verify/extract_groupdefs.js
node verify/check_group_ops.js
node verify/check_point_orbits.js
```

The first copies the group definitions out of `index.html`. The second checks closure under composition, the required rotation orders, and that mirrors and glides are present or absent exactly as each group requires, so a group drawn with too much symmetry fails as well as one with too little. The third checks the orbits of literal test points. All 17 groups pass. Changing one p4 rotation from 90 to 60 degrees makes both checks fail, which is how the checks were shown to catch real faults.

## Known limitations

- Motif mode draws in a full cell, not in a minimal asymmetric fundamental domain.
- Recorded GIFs are a fixed four-second loop and do not always close perfectly.
- World mode's SVG export embeds a PNG snapshot of the field, not vector data.
- Autosave and saved designs are local to one browser on one device.
- A design saved in World mode stores the seed motif and preset name, so loading it restarts the field's evolution instead of resuming mid-frame.
- Escher edge matching covers p1, p2 and p4 only.
- Not tested on real phones or with screen readers.
