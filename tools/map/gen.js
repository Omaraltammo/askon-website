/* Builds /map-data.js for the projects page: Syria's governorates + the world for the globe.
   Run:  npm i d3-geo topojson-client world-atlas   then   node gen.js <geoBoundaries SYR ADM1 geojson>
   Sources: governorates OCHA via geoBoundaries gbOpen (CC BY 3.0 IGO), world Natural Earth via world-atlas (public domain). */
const fs = require("fs"), path = require("path"); if (process.env.MODS) module.paths.push(process.env.MODS);
const d3 = require("d3-geo"), tp = require("topojson-client"), sy = JSON.parse(fs.readFileSync(process.argv[2]));
sy.features.forEach(f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(p => p.forEach(r => { if (d3.geoArea({ type: "Polygon", coordinates: [r] }) > 2 * Math.PI) r.reverse(); })));
const pr = d3.geoMercator().fitExtent([[24, 24], [976, 856]], sy);
function dp(p, e) { if (p.length < 3) return p; let m = 0, k = 0; const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 1; i < p.length - 1; i++) { const d = L ? Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); if (d > m) { m = d; k = i; } }
  return m > e ? dp(p.slice(0, k + 1), e).slice(0, -1).concat(dp(p.slice(k), e)) : [a, b]; }
const ring = (r, e) => { const h = r.length >> 1; return dp(r.slice(0, h + 1), e).slice(0, -1).concat(dp(r.slice(h), e)).slice(0, -1); };
const ID = { Damascus: "dm", Aleppo: "al", "Rural Damascus": "rd", Homs: "hm", Hama: "ha", Lattakia: "lt", Idleb: "id", "Al-Hasakeh": "hs", "Deir-ez-Zor": "dz", Tartous: "tr", "Ar-Raqqa": "rq", "Dar'a": "dr", "As-Sweida": "sw", Quneitra: "qn" };
const G = {}, F = {};
sy.features.forEach(f => { let d = ""; (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(P => P.forEach(r => { const s = ring(r.map(c => pr(c)), 0.14); if (s.length > 3) d += "M" + s.map(c => c.map(v => +v.toFixed(1)).join(" ")).join("L") + "Z"; }));
  const k = ID[f.properties.shapeName]; F[k] = f; G[k] = { d, b: d3.geoPath(pr).bounds(f).flat().map(v => +v.toFixed(1)) }; });
/* where each coverage was filmed: [lon, lat, governorate]. The name on the page comes from build.py */
const PT = require("./places.json"), P = {};
for (const k in PT) P[k] = PT[k].map(([lon, lat, g]) => { if (!d3.geoContains(F[g], [lon, lat])) console.warn("outside its governorate:", k, g); return [g, ...pr([lon, lat]).map(v => +v.toFixed(1))]; });
/* world: 110 m, tenths of a degree, delta coded, longest rings first */
const wa = JSON.parse(fs.readFileSync(require.resolve("world-atlas/countries-110m.json"))), W = [], S = [];
tp.feature(wa, wa.objects.countries).features.forEach(f => { if (f.properties.name === "Antarctica") return; (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(p => { const r = p[0].slice(0, -1).map(c => c.map(v => Math.round(v * 10))), o = []; let x = 0, y = 0; r.forEach(c => { o.push(c[0] - x, c[1] - y); x = c[0]; y = c[1]; }); (f.properties.name === "Syria" ? S : W).push(o); }); });
const c = pr.invert([500, 440]);
const out = { c: c.map(v => +v.toFixed(3)), km: +pr.scale().toFixed(1), g: G, p: P, w: W, s: S };
fs.writeFileSync(path.join(__dirname, "../../map-data.js"), "/* made by tools/map/gen.js. Governorates: OCHA via geoBoundaries (CC BY 3.0 IGO). World: Natural Earth. */\nvar ASKON_MAP=" + JSON.stringify(out) + ";\n");
console.log("km", out.km, "centre", out.c, JSON.stringify(P), "g", JSON.stringify(G).length, "w", JSON.stringify(W).length);
