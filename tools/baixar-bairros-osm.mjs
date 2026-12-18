#!/usr/bin/env node
// Baixa limites REAIS de bairros de Foz do Iguaçu do OpenStreetMap (Overpass API) e salva como GeoJSON.
// Rode no seu computador (precisa de internet):   node tools/baixar-bairros-osm.mjs
// Resultado: tools/bairros-foz.geojson  → abra em https://geojson.io, junte os bairros de cada zona
// (ferramenta "Merge"/ou desenhe) e cole em data/zonas.js. Depois rode `npm test` (checa sobreposição).
import fs from "node:fs";

const consulta = `
[out:json][timeout:90];
area["name"="Foz do Iguaçu"]["boundary"="administrative"]->.cidade;
(
  relation(area.cidade)["boundary"="administrative"]["admin_level"~"9|10"];
  relation(area.cidade)["place"~"suburb|neighbourhood"];
);
out geom;`;

const res = await fetch("https://overpass-api.de/api/interpreter", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: "data=" + encodeURIComponent(consulta),
});
if (!res.ok) throw new Error(`Overpass respondeu ${res.status}`);
const dados = await res.json();

// Junta os "ways" de cada relação em anéis (aproximação suficiente para bairros simples)
function aneisDaRelacao(rel) {
  const segmentos = rel.members.filter((m) => m.role === "outer" && m.geometry).map((m) => m.geometry.map((p) => [p.lon, p.lat]));
  const aneis = [];
  while (segmentos.length) {
    let anel = segmentos.shift();
    let mudou = true;
    while (mudou && !(anel.length > 3 && anel[0][0] === anel.at(-1)[0] && anel[0][1] === anel.at(-1)[1])) {
      mudou = false;
      for (let i = 0; i < segmentos.length; i++) {
        const s = segmentos[i], fim = anel.at(-1);
        if (s[0][0] === fim[0] && s[0][1] === fim[1]) { anel = anel.concat(s.slice(1)); segmentos.splice(i, 1); mudou = true; break; }
        const r = [...s].reverse();
        if (r[0][0] === fim[0] && r[0][1] === fim[1]) { anel = anel.concat(r.slice(1)); segmentos.splice(i, 1); mudou = true; break; }
      }
    }
    if (anel.length > 3) aneis.push(anel);
  }
  return aneis;
}

const features = dados.elements.filter((e) => e.type === "relation").flatMap((rel) =>
  aneisDaRelacao(rel).map((anel) => ({
    type: "Feature",
    properties: { nome: rel.tags?.name || "(sem nome)", osm_id: rel.id },
    geometry: { type: "Polygon", coordinates: [anel] },
  })));

fs.writeFileSync(new URL("./bairros-foz.geojson", import.meta.url), JSON.stringify({ type: "FeatureCollection", features }, null, 2));
console.log(`${features.length} polígonos salvos em tools/bairros-foz.geojson`);
console.log("Bairros:", [...new Set(features.map((f) => f.properties.nome))].sort().join(", "));
