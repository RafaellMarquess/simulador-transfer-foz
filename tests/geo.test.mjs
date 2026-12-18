import test from "node:test";
import assert from "node:assert/strict";
import { ZONAS_GEOJSON } from "../data/zonas.js";
import { carregarZonas, pontoNoPoligono, pontoNoAnel, zonaPorCoordenada, escaparHtml } from "../js/geo.js";

const zonas = carregarZonas(ZONAS_GEOJSON);
const quadrado = [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]; // [lng, lat]

test("ponto dentro / fora de um quadrado", () => {
  assert.equal(pontoNoAnel(5, 5, quadrado), true);
  assert.equal(pontoNoAnel(11, 5, quadrado), false);
  assert.equal(pontoNoAnel(5, -1, quadrado), false);
});

test("buraco em polígono exclui o ponto", () => {
  const buraco = [[4, 4], [4, 6], [6, 6], [6, 4], [4, 4]];
  assert.equal(pontoNoPoligono(5, 5, [quadrado, buraco]), false);
  assert.equal(pontoNoPoligono(2, 2, [quadrado, buraco]), true);
});

test("pontos conhecidos caem na zona esperada", () => {
  assert.equal(zonaPorCoordenada(-25.5103, -54.596, zonas)?.id, "zona_centro"); // ponto de embarque
  assert.equal(zonaPorCoordenada(-25.470, -54.577, zonas)?.id, "zona_itaipu");
  assert.equal(zonaPorCoordenada(-25.609, -54.490, zonas)?.id, "zona_aeroporto");
  assert.equal(zonaPorCoordenada(-25.605, -54.569, zonas)?.id, "zona_argentina");
});

test("fora de todas as zonas retorna null (sem preço de zona vizinha)", () => {
  assert.equal(zonaPorCoordenada(-25.5, -54.62, zonas), null); // oeste: lado paraguaio
  assert.equal(zonaPorCoordenada(-25.60, -54.62, zonas), null); // Ciudad del Este / Hernandarias
  assert.equal(zonaPorCoordenada(-25.70, -54.5, zonas), null);
  assert.equal(zonaPorCoordenada(-25.62, -54.54, zonas), null); // Argentina fora do retângulo da feirinha
});

test("zonas não se sobrepõem (varredura em grade)", () => {
  let analisados = 0, cobertos = 0;
  for (let lat = -25.64; lat <= -25.43; lat += 0.0015) {
    for (let lng = -54.61; lng <= -54.45; lng += 0.0015) {
      const dentro = zonas.filter((z) => z.poligonos.some((p) => pontoNoPoligono(lat, lng, p)));
      assert.ok(dentro.length <= 1, `sobreposição em ${lat.toFixed(4)},${lng.toFixed(4)}: ${dentro.map((z) => z.id)}`);
      analisados++; if (dentro.length) cobertos++;
    }
  }
  assert.ok(cobertos / analisados > 0.3, "cobertura inesperadamente baixa");
});

test("cada zona tem preços e anel fechado", () => {
  for (const z of zonas) {
    assert.ok(z.precoIda > 0 && z.precoIdaVolta >= z.precoIda, `${z.id}: preços`);
    const anel = z.poligonos[0][0];
    assert.deepEqual(anel[0], anel.at(-1), `${z.id}: anel aberto`);
    assert.ok(z.cor && z.curto && z.nome);
  }
  assert.equal(new Set(zonas.map((z) => z.id)).size, zonas.length, "ids duplicados");
});

test("escaparHtml neutraliza tags", () => {
  assert.equal(escaparHtml(`<img src=x onerror="a()">`), "&lt;img src=x onerror=&quot;a()&quot;&gt;");
});
