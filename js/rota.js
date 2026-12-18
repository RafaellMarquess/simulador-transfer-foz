// Rota de carro via OSRM (servidor público de demonstração; para produção alto-volume, hospede o seu).
import { distanciaKm } from "./geo.js";

// Retorna { km, min, geometria: [[lat,lng],...] | null, estimada }.
// Lança AbortError se cancelado (o chamador ignora).
export async function calcularRota(origem, destino, signal) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origem[1]},${origem[0]};${destino[1]},${destino[0]}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`OSRM ${res.status}`);
    const dados = await res.json();
    const rota = dados.routes?.[0];
    if (rota) {
      return {
        km: rota.distance / 1000,
        min: Math.max(3, Math.round(rota.duration / 60)),
        geometria: rota.geometry.coordinates.map((c) => [c[1], c[0]]),
        estimada: false,
      };
    }
  } catch (e) {
    if (e.name === "AbortError") throw e;
  }
  // Fallback: linha reta × fator urbano
  const km = distanciaKm(origem[0], origem[1], destino[0], destino[1]) * 1.32;
  return { km, min: Math.max(4, Math.round(km * 2.1)), geometria: null, estimada: true };
}
