// Estado do orçamento + persistência (link compartilhável e localStorage).
import { CONFIG } from "../data/config.js";

const CHAVE_CACHE = "transfer-foz:v1";

export function dataHoje(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function horaAgora(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function estadoInicial() {
  return {
    destino: null, // { nome, bairro, lat, lng }
    tipo: "ida", // "ida" | "idavolta"
    veiculo: CONFIG.veiculos[0].id,
    pax: 1,
    data: dataHoje(),
    hora: horaAgora(),
    esperaHoras: 0,
    paradas: 0,
  };
}

const num = (v) => (v === null || v === "" || v === undefined ? NaN : Number(v));
const inteiro = (v, min, max, padrao) => {
  const n = num(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : padrao;
};

// Valida qualquer objeto "sujo" (URL ou cache) e devolve só campos seguros.
export function sanitizar(bruto, base = estadoInicial()) {
  const e = { ...base };
  const b = bruto || {};
  const lat = num(b.lat), lng = num(b.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    e.destino = {
      nome: String(b.nome || "Local selecionado").slice(0, 120),
      bairro: String(b.bairro || "").slice(0, 160),
      lat, lng,
    };
  }
  if (b.tipo === "ida" || b.tipo === "idavolta") e.tipo = b.tipo;
  if (CONFIG.veiculos.some((v) => v.id === b.veiculo)) e.veiculo = b.veiculo;
  e.pax = inteiro(b.pax, 1, 40, e.pax);
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.data || "")) e.data = b.data;
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(b.hora || "")) e.hora = b.hora;
  e.esperaHoras = inteiro(b.esperaHoras, 0, CONFIG.adicionais.espera.maxHoras, 0);
  e.paradas = inteiro(b.paradas, 0, CONFIG.adicionais.paradaExtra.max, 0);
  return e;
}

// ---- Link compartilhável: ?dest=...&b=...&lat=...&lng=...&t=ida&v=carro&p=2&d=2026-12-20&h=14:30&e=1&x=1
export function estadoParaQuery(e) {
  const q = new URLSearchParams();
  if (e.destino) {
    q.set("dest", e.destino.nome);
    if (e.destino.bairro) q.set("b", e.destino.bairro);
    q.set("lat", e.destino.lat.toFixed(5));
    q.set("lng", e.destino.lng.toFixed(5));
  }
  q.set("t", e.tipo);
  q.set("v", e.veiculo);
  q.set("p", String(e.pax));
  q.set("d", e.data);
  q.set("h", e.hora);
  if (e.esperaHoras) q.set("e", String(e.esperaHoras));
  if (e.paradas) q.set("x", String(e.paradas));
  return q.toString();
}

export function estadoDeQuery(search, base = estadoInicial()) {
  const q = new URLSearchParams(search);
  if (![...q.keys()].length) return null;
  return sanitizar({
    nome: q.get("dest"), bairro: q.get("b"), lat: q.get("lat"), lng: q.get("lng"),
    tipo: q.get("t"), veiculo: q.get("v"), pax: q.get("p"), data: q.get("d"), hora: q.get("h"),
    esperaHoras: q.get("e"), paradas: q.get("x"),
  }, base);
}

export function linkCompartilhavel(e, loc = globalThis.location) {
  return `${loc.origin}${loc.pathname}?${estadoParaQuery(e)}`;
}

// ---- localStorage (pode falhar em aba anônima / bloqueado)
export function salvarCache(e) {
  try {
    localStorage.setItem(CHAVE_CACHE, JSON.stringify({
      ...(e.destino || {}), tipo: e.tipo, veiculo: e.veiculo, pax: e.pax,
    }));
  } catch { /* sem cache, tudo bem */ }
}

export function lerCache() {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE_CACHE) || "null");
    return bruto ? sanitizar(bruto) : null;
  } catch {
    return null;
  }
}
