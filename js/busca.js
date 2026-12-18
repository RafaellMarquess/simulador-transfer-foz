// Busca de endereços: locais populares (instantâneo) + Photon, com fallback no Nominatim.
import { normalizarTexto } from "./geo.js";

// Caixa de Foz do Iguaçu / Tríplice Fronteira
const LIMITES = { latMin: -25.67, latMax: -25.38, lngMin: -54.70, lngMax: -54.40 };

const dentroDaCaixa = (lat, lng) =>
  lat >= LIMITES.latMin && lat <= LIMITES.latMax && lng >= LIMITES.lngMin && lng <= LIMITES.lngMax;

export function filtrarLocais(locais, termo) {
  const palavras = normalizarTexto(termo).split(/\s+/).filter(Boolean);
  return locais.filter((l) => {
    const alvo = normalizarTexto(`${l.nome} ${l.bairro}`);
    return palavras.every((p) => alvo.includes(p));
  });
}

async function buscarPhoton(termo, signal) {
  const t = normalizarTexto(termo);
  const consulta = t.includes("foz") || t.includes("iguazu") ? termo : `${termo} Foz do Iguaçu`;
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(consulta)}&lat=-25.545&lon=-54.555&limit=10`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Photon ${res.status}`);
  const dados = await res.json();
  return (dados.features || [])
    .filter((f) => dentroDaCaixa(f.geometry.coordinates[1], f.geometry.coordinates[0]))
    .map((f) => {
      const p = f.properties;
      const nome = p.name || p.street || "Local encontrado";
      const bairro = [p.street && p.street !== nome ? p.street : "", p.district || p.suburb, p.city || "Foz do Iguaçu"]
        .filter(Boolean).join(" • ");
      return { nome, bairro, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
    });
}

async function buscarNominatim(termo, signal) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(termo)}&viewbox=-54.68,-25.40,-54.42,-25.66&bounded=1&limit=5&addressdetails=1`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  return (await res.json()).map((l) => ({
    nome: l.display_name.split(",")[0],
    bairro: l.address?.suburb || l.address?.road || "Foz do Iguaçu",
    lat: parseFloat(l.lat),
    lng: parseFloat(l.lon),
  }));
}

// Retorna { itens, falhou }. `falhou` = true só quando NENHUMA fonte online respondeu.
// Lança AbortError se a busca foi cancelada (o chamador ignora).
export async function buscarOnline(termo, locaisLocais, signal) {
  const itens = [...locaisLocais];
  const jaExiste = (i) => itens.some((c) => normalizarTexto(c.nome) === normalizarTexto(i.nome) && Math.abs(c.lat - i.lat) < 0.002);
  let alguemRespondeu = false;

  try {
    (await buscarPhoton(termo, signal)).forEach((i) => { if (!jaExiste(i)) itens.push(i); });
    alguemRespondeu = true;
  } catch (e) {
    if (e.name === "AbortError") throw e;
  }

  if (itens.length < 3) {
    try {
      (await buscarNominatim(termo, signal)).forEach((i) => { if (!jaExiste(i)) itens.push(i); });
      alguemRespondeu = true;
    } catch (e) {
      if (e.name === "AbortError") throw e;
    }
  }
  return { itens: itens.slice(0, 6), falhou: !alguemRespondeu };
}
