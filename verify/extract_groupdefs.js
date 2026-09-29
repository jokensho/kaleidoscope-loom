// Pull the transform helpers and groupDefs() verbatim out of ../index.html into
// groupdefs.extracted.js, so both checks test the shipped code rather than a
// hand-copied version of it. Run this first, then either check:
//   node verify/extract_groupdefs.js && node verify/check_group_ops.js && node verify/check_point_orbits.js
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const start = html.indexOf("  function rot(deg) {");
const gd = html.indexOf("function groupDefs", start);
if (start < 0 || gd < 0) throw new Error("markers not found in index.html; the extraction needs updating");
let i = html.indexOf("{", gd), depth = 0;
for (; i < html.length; i++) {
  if (html[i] === "{") depth++;
  else if (html[i] === "}" && --depth === 0) break;
}
const body = html.slice(start, i + 1);
const out = '"use strict";\n' + body +
  "\nmodule.exports = { rot, ID, REFLECT_X, REFLECT_Y, ROT180, DIAG1, DIAG2, compose: composeOps, groupDefs };\n";
fs.writeFileSync(path.join(__dirname, "groupdefs.extracted.js"), out);
console.log(`extracted ${body.split("\n").length} lines of group definitions from index.html`);
