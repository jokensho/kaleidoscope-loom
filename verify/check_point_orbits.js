"use strict";
// Independent, point-based cross-check of the same transform sets, using a
// different method than checker.js's algebraic fixed-point argument: it
// literally builds the orbit of test points under (lattice translation) x
// (op), then tests whether specific candidate rotations / reflections /
// glides map that orbit onto itself. Two directions matter (per the task):
// this both confirms required symmetries hold and confirms forbidden ones
// do not, by testing points that a too-symmetric or too-asymmetric op set
// would get wrong.

const { compose, groupDefs } = require("./groupdefs.extracted.js");

const EPS = 1e-6;
const S = 137;

function fullElement(def, n, m, op) {
  const v = { x: n * def.t1.x + m * def.t2.x, y: n * def.t1.y + m * def.t2.y };
  return compose({ a: 1, b: 0, c: 0, d: 1, ex: v.x, ey: v.y }, op);
}

function apply(op, p) {
  return { x: op.a * p.x + op.c * p.y + op.ex, y: op.b * p.x + op.d * p.y + op.ey };
}

function buildOrbit(def, testPoints, range) {
  const orbit = [];
  for (let n = -range; n <= range; n++) {
    for (let m = -range; m <= range; m++) {
      for (const op of def.ops) {
        const elem = fullElement(def, n, m, op);
        for (const p of testPoints) orbit.push(apply(elem, p));
      }
    }
  }
  return orbit;
}

function inOrbit(p, orbit, eps) {
  for (const q of orbit) {
    if (Math.abs(q.x - p.x) < eps && Math.abs(q.y - p.y) < eps) return true;
  }
  return false;
}

// Fraction of a probe set (transformed test points, restricted to a central
// window so range-edge truncation doesn't produce false negatives) that
// lands back in the orbit.
function fractionPreserved(transformFn, testPoints, def, orbit, range) {
  let hit = 0, total = 0;
  const window = def.t1.x * (range - 1); // stay well inside the checked orbit range
  for (let n = -1; n <= 1; n++) {
    for (let m = -1; m <= 1; m++) {
      for (const p0 of testPoints) {
        const base = { x: p0.x + n * def.t1.x + m * def.t2.x, y: p0.y + n * def.t1.y + m * def.t2.y };
        if (Math.abs(base.x) > window || Math.abs(base.y) > window) continue;
        total++;
        const t = transformFn(base);
        if (inOrbit(t, orbit, 1e-4)) hit++;
      }
    }
  }
  return total === 0 ? 0 : hit / total;
}

function rotationAbout(center, deg) {
  const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return (p) => {
    const dx = p.x - center.x, dy = p.y - center.y;
    return { x: center.x + c * dx - s * dy, y: center.y + s * dx + c * dy };
  };
}
function reflectAcrossLine(pointOnLine, dirDeg) {
  const t = dirDeg * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);
  return (p) => {
    const dx = p.x - pointOnLine.x, dy = p.y - pointOnLine.y;
    const proj = dx * ux + dy * uy;
    const px = proj * ux, py = proj * uy;
    const rx = 2 * px - dx, ry = 2 * py - dy;
    return { x: pointOnLine.x + rx, y: pointOnLine.y + ry };
  };
}

function main() {
  const GROUP_ORDER = ["p1", "p2", "pm", "pg", "cm", "pmm", "pmg", "pgg", "cmm",
    "p4", "p4m", "p4g", "p3", "p3m1", "p31m", "p6", "p6m"];
  const defs = groupDefs(S);
  // Deliberately asymmetric test points (not on any obvious axis/diagonal),
  // in local (pre-lattice) coordinates.
  const testPoints = [{ x: 13, y: 29 }, { x: 41, y: 7 }, { x: -19, y: 5 }];
  const range = 3;

  const REQUIRED = {
    p1: { rot: [], mirror: [], glide: [] },
    p2: { rot: [180], mirror: [], glide: [] },
    pm: { rot: [], mirror: [{ p: { x: 0, y: 0 }, deg: 90 }], glide: [] }, // REFLECT_X: line is the y-axis (dir 90deg)
    pg: { rot: [], mirror: [], glide: [{ p: { x: 0, y: 0 }, deg: 0, t: { x: S / 2, y: 0 } }] },
    cm: { rot: [], mirror: [{ p: { x: 0, y: 0 }, deg: 90 }], glide: [{ p: { x: S / 4, y: 0 }, deg: 90, t: { x: 0, y: S / 2 } }] },
    pmm: { rot: [180], mirror: [{ p: { x: 0, y: 0 }, deg: 90 }, { p: { x: 0, y: 0 }, deg: 0 }], glide: [] },
    pmg: { rot: [180], mirror: [{ p: { x: S / 4, y: 0 }, deg: 90 }], glide: [{ p: { x: 0, y: 0 }, deg: 0, t: { x: S / 2, y: 0 } }] },
    pgg: { rot: [180], mirror: [], glide: [{ p: { x: 0, y: 0 }, deg: 90, t: { x: S / 2, y: S / 2 } }] },
    cmm: { rot: [180], mirror: [{ p: { x: 0, y: 0 }, deg: 90 }, { p: { x: 0, y: 0 }, deg: 0 }], glide: [{ p: { x: S / 4, y: 0 }, deg: 90, t: { x: 0, y: S / 2 } }] },
    p4: { rot: [90, 180], mirror: [], glide: [] },
    p4m: { rot: [90, 180], mirror: [{ p: { x: 0, y: 0 }, deg: 90 }, { p: { x: 0, y: 0 }, deg: 45 }], glide: [] },
    p4g: { rot: [90, 180], mirror: [], glide: [{ p: { x: 0, y: 0 }, deg: 90, t: { x: S / 2, y: S / 2 } }] },
    p3: { rot: [120], mirror: [], glide: [] },
    p3m1: { rot: [120], mirror: [{ p: { x: 0, y: 0 }, deg: 0 }], glide: [] },
    p31m: { rot: [120], mirror: [], glide: [] }, // mirror deliberately not through origin, see checker.js
    p6: { rot: [60, 120], mirror: [], glide: [] },
    p6m: { rot: [60, 120], mirror: [{ p: { x: 0, y: 0 }, deg: 0 }], glide: [] }
  };
  // FORBIDDEN: symmetries that would indicate too much symmetry if present.
  const FORBIDDEN = {
    p1: { rot: [180], mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] },
    p2: { rot: [90], mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] },
    pm: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] }, // no perpendicular mirror
    pg: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }, { p: { x: 0, y: 0 }, deg: 90 }] },
    // cm has one mirror direction only; a horizontal mirror or a 2-fold
    // rotation would make it cmm.
    cm: { rot: [180], mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] },
    pmg: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] }, // glide direction has no mirror
    pgg: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }, { p: { x: 0, y: 0 }, deg: 90 }] },
    p4: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }, { p: { x: 0, y: 0 }, deg: 45 }] },
    p4g: { mirror: [{ p: { x: 0, y: 0 }, deg: 90 }, { p: { x: 0, y: 0 }, deg: 0 }] }, // axis mirrors through the 4-fold center absent
    p3: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] },
    p31m: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] }, // no mirror THROUGH the origin 3-fold center
    p6: { mirror: [{ p: { x: 0, y: 0 }, deg: 0 }] },
    p4m: { rot: [45] } // not an 8-fold pattern
  };

  let allPass = true;
  for (const name of GROUP_ORDER) {
    const def = defs[name];
    const orbit = buildOrbit(def, testPoints, range);
    const problems = [];
    const req = REQUIRED[name] || {};
    const forb = FORBIDDEN[name] || {};
    for (const deg of (req.rot || [])) {
      const frac = fractionPreserved(rotationAbout({ x: 0, y: 0 }, deg), testPoints, def, orbit, range);
      if (frac < 0.999) problems.push("required rotation " + deg + " deg only preserved " + (frac * 100).toFixed(1) + "% of probes");
    }
    for (const mir of (req.mirror || [])) {
      const frac = fractionPreserved(reflectAcrossLine(mir.p, mir.deg), testPoints, def, orbit, range);
      if (frac < 0.999) problems.push("required mirror through (" + mir.p.x + "," + mir.p.y + ") @" + mir.deg + "deg only preserved " + (frac * 100).toFixed(1) + "%");
    }
    for (const gl of (req.glide || [])) {
      const reflect = reflectAcrossLine(gl.p, gl.deg);
      const glideFn = (p) => { const r = reflect(p); return { x: r.x + gl.t.x, y: r.y + gl.t.y }; };
      const frac = fractionPreserved(glideFn, testPoints, def, orbit, range);
      if (frac < 0.999) problems.push("required glide through (" + gl.p.x + "," + gl.p.y + ") @" + gl.deg + "deg +(" + gl.t.x + "," + gl.t.y + ") only preserved " + (frac * 100).toFixed(1) + "%");
    }
    for (const deg of (forb.rot || [])) {
      const frac = fractionPreserved(rotationAbout({ x: 0, y: 0 }, deg), testPoints, def, orbit, range);
      if (frac > 0.001) problems.push("forbidden rotation " + deg + " deg unexpectedly preserved " + (frac * 100).toFixed(1) + "% of probes");
    }
    for (const mir of (forb.mirror || [])) {
      const frac = fractionPreserved(reflectAcrossLine(mir.p, mir.deg), testPoints, def, orbit, range);
      if (frac > 0.001) problems.push("forbidden mirror through (" + mir.p.x + "," + mir.p.y + ") @" + mir.deg + "deg unexpectedly preserved " + (frac * 100).toFixed(1) + "%");
    }
    const pass = problems.length === 0;
    if (!pass) allPass = false;
    console.log((pass ? "PASS" : "FAIL") + "  " + name.padEnd(6) + (problems.length ? "  <-- " + problems.join("; ") : "  (point-orbit checks ok)"));
  }
  console.log("\n" + (allPass ? "ALL GROUPS PASS (point-orbit)" : "SOME GROUPS FAILED (point-orbit)"));
  process.exitCode = allPass ? 0 : 1;
}

main();
