// Funções geográficas puras (sem DOM, sem Leaflet): testáveis com `npm test`.

export function normalizarTexto(txt) {
  return String(txt ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function escaparHtml(txt) {
  return String(txt ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// Ray casting. `anel` é um anel GeoJSON: [[lng, lat], ...]
export function pontoNoAnel(lat, lng, anel) {
  let dentro = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, yi] = anel[i]; // x = lng, y = lat
    const [xj, yj] = anel[j];
    if ((yi > lat) !== (yj > lat) && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      dentro = !dentro;
    }
  }
  return dentro;
}

// Polygon: [anelExterno, ...buracos]
export function pontoNoPoligono(lat, lng, poligono) {
  if (!poligono.length || !pontoNoAnel(lat, lng, poligono[0])) return false;
  return !poligono.slice(1).some((buraco) => pontoNoAnel(lat, lng, buraco));
}

export function poligonosDaGeometria(geometry) {
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  return [];
}

export function centroide(anel) {
  const pts = anel.slice(0, -1);
  const lng = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const lat = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return [lat, lng];
}

// Converte o GeoJSON em uma lista simples de zonas.
export function carregarZonas(geojson) {
  return geojson.features.map((f) => {
    const poligonos = poligonosDaGeometria(f.geometry);
    return {
      ...f.properties,
      poligonos,
      etiqueta: f.properties.etiqueta || centroide(poligonos[0][0]),
    };
  });
}

// Retorna a zona que contém o ponto, ou null se estiver fora de todas as zonas.
export function zonaPorCoordenada(lat, lng, zonas) {
  return zonas.find((z) => z.poligonos.some((p) => pontoNoPoligono(lat, lng, p))) || null;
}

export function distanciaKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
