/* Builds /map-data.js for the projects page: Syria's governorates + the world for the globe.
   Run:  npm i d3-geo topojson-client world-atlas   then   node gen.js <geoBoundaries SYR ADM1 geojson> <SYR ADM2 topojson> <ne_10m_rivers_lake_centerlines.geojson> <ne_10m_lakes.geojson>
   Sources: governorates OCHA via geoBoundaries gbOpen (CC BY 3.0 IGO), world, rivers and lakes Natural Earth (public domain), towns GeoNames (CC BY 4.0). */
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
/* Damascus and its countryside are shown as one governorate: the city is the hole in the countryside, so the hole is simply dropped */
{ const rd = sy.features.find(f => f.properties.shapeName === "Rural Damascus"), g = rd.geometry; if (g.type === "Polygon") g.coordinates = [g.coordinates[0]]; else g.coordinates = g.coordinates.map(p => [p[0]]); sy.features = sy.features.filter(f => f.properties.shapeName !== "Damascus"); }
/* the roomiest place for a name: the point with most free width, a few lines tall */
function room(d3poly) { const rs = (d3poly.geometry.type === "Polygon" ? [d3poly.geometry.coordinates] : d3poly.geometry.coordinates).map(p => p[0].map(c => pr(c))), big = rs.sort((a, b) => b.length - a.length)[0], xs = big.map(p => p[0]), ys = big.map(p => p[1]);
  const span = y => { const h = []; for (let i = 0, j = big.length - 1; i < big.length; j = i++) { const a = big[i], b = big[j]; if ((a[1] > y) !== (b[1] > y)) h.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } return h.sort((a, b) => a - b); };
  const y0 = Math.min(...ys), y1 = Math.max(...ys), my = (y0 + y1) / 2; let best = [-1]; for (let y = y0 + 14; y < y1 - 14; y += 2) { const mid = span(y); for (let i = 0; i + 1 < mid.length; i += 2) { let l = mid[i], r = mid[i + 1]; for (const o of [-13, -7, 7, 13]) { const s = span(y + o), m = (mid[i] + mid[i + 1]) / 2; let ok = false; for (let q = 0; q + 1 < s.length; q += 2) if (s[q] <= m && s[q + 1] >= m) { l = Math.max(l, s[q]); r = Math.min(r, s[q + 1]); ok = true; } if (!ok) { l = r = m; } } const w = Math.min(r - l, 150) - Math.abs(y - my) * 0.25; if (w > best[0]) best = [w, (l + r) / 2, y]; } } return best.slice(1).map(v => +v.toFixed(1)); }
sy.features.forEach(f => { let d = ""; (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(P => P.forEach(r => { const s = ring(r.map(c => pr(c)), 0.14); if (s.length > 3) d += "M" + s.map(c => c.map(v => +v.toFixed(1)).join(" ")).join("L") + "Z"; }));
  const k = ID[f.properties.shapeName]; F[k] = f; G[k] = { d, b: d3.geoPath(pr).bounds(f).flat().map(v => +v.toFixed(1)), n: room(f) }; });
/* where each coverage was filmed: [lon, lat, governorate]. The name on the page comes from build.py */
const PT = require("./places.json"), P = {};
for (const k in PT) P[k] = PT[k].map(([lon, lat, g]) => { if (!d3.geoContains(F[g], [lon, lat])) console.warn("outside its governorate:", k, g); return [g, ...pr([lon, lat]).map(v => +v.toFixed(1))]; });
/* world: 110 m, tenths of a degree, delta coded, longest rings first */
const wa = JSON.parse(fs.readFileSync(require.resolve("world-atlas/countries-110m.json"))), W = [], S = [];
tp.feature(wa, wa.objects.countries).features.forEach(f => { if (f.properties.name === "Antarctica") return; (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(p => { const r = p[0].slice(0, -1).map(c => c.map(v => Math.round(v * 10))), o = []; let x = 0, y = 0; r.forEach(c => { o.push(c[0] - x, c[1] - y); x = c[0]; y = c[1]; }); (f.properties.name === "Syria" ? S : W).push(o); }); });
/* detail: district lines, rivers and lakes, towns, and the neighbours around */
const line = (cs, e) => { const q = dp(cs.map(c => pr(c)), e); return "M" + q.map(c => c.map(v => +v.toFixed(1)).join(" ")).join("L"); };
const a2 = JSON.parse(fs.readFileSync(process.argv[3])), o2 = a2.objects[Object.keys(a2.objects)[0]], bigDam = g => ["Damascus", "Rural Damascus"].includes(g.properties.shapeName);
const mesh = tp.mesh(a2, o2, (a, b) => a !== b && !(bigDam(a) && bigDam(b))), DL = mesh.coordinates.filter(l => l.length > 1).map(l => line(l, 0.35)).join("");
const near = b => c => c[0] > b[0] && c[0] < b[2] && c[1] > b[1] && c[1] < b[3], BB = [28, 26, 52, 43], rv = JSON.parse(fs.readFileSync(process.argv[4])), lk = JSON.parse(fs.readFileSync(process.argv[5]));
const RV = rv.features.filter(f => f.geometry && ["Firat", "Al Furat", "Euphrates", "Tigris", "Dicle"].includes(f.properties.name)).flatMap(f => f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates).filter(l => l.some(near(BB))).map(l => line(l, 0.6)).join("");
const LK = lk.features.filter(f => f.geometry && ["Buhayrat al-Assad", "Ataturk Barajt", "Sea of Galilee"].includes(f.properties.name)).flatMap(f => f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => line(p[0], 0.4) + "Z").join("");
function clip(r, b) { const cut = (p, ins, x) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], z = p[(i + p.length - 1) % p.length]; if (ins(a)) { if (!ins(z)) o.push(x(z, a)); o.push(a); } else if (ins(z)) o.push(x(z, a)); } return o; }, at = (k, v) => (a, c) => { const t = (v - a[k]) / (c[k] - a[k]); return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; };
  r = cut(r, p => p[0] >= b[0], at(0, b[0])); r = cut(r, p => p[0] <= b[2], at(0, b[2])); r = cut(r, p => p[1] >= b[1], at(1, b[1])); return cut(r, p => p[1] <= b[3], at(1, b[3])); }
const w10 = JSON.parse(fs.readFileSync(require.resolve("world-atlas/countries-10m.json"))), NB = [];
tp.feature(w10, w10.objects.countries).features.forEach(f => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).forEach(p => { if (!p[0].some(near(BB))) return; const r = clip(p[0].slice(0, -1).filter(c => Math.abs(c[1]) < 80).map(c => pr(c)), [-1000, -800, 2000, 1750]); if (r.length < 4) return; const xs = r.map(q => q[0]), ys = r.map(q => q[1]); if (Math.max(...xs) - Math.min(...xs) < 12) return; const s = ring(r, 0.8); if (s.length > 2) NB.push("M" + s.map(c => c.map(v => Math.round(v * 2) / 2).join(" ")).join("L") + "Z"); }));
const TW = require("./towns.json").map(([lon, lat, ar, en]) => { const g = Object.keys(F).find(k => d3.geoContains(F[k], [lon, lat])); if (!g) console.warn("town outside:", en); return [g || "", ...pr([lon, lat]).map(v => +v.toFixed(1)), ar, en]; });
const c = pr.invert([500, 440]);
const out = { c: c.map(v => +v.toFixed(3)), km: +pr.scale().toFixed(1), g: G, p: P, w: W, s: S, d: DL, r: RV, l: LK, nb: NB.join(""), t: TW };
fs.writeFileSync(path.join(__dirname, "../../map-data.js"), "/* made by tools/map/gen.js. Governorates: OCHA via geoBoundaries (CC BY 3.0 IGO). World, rivers: Natural Earth. Towns: GeoNames (CC BY 4.0). */\nvar ASKON_MAP=" + JSON.stringify(out) + ";\n");
console.log("km", out.km, "centre", out.c, JSON.stringify(P), "g", JSON.stringify(G).length, "w", JSON.stringify(W).length, "districts", DL.length, "rivers", RV.length, LK.length, "neighbours", out.nb.length, JSON.stringify(Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.n]))));
