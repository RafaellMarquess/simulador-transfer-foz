import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG } from "../data/config.js";
import { calcularOrcamento, faixaHoraria, montarMensagem, precoBase, veiculoParaPassageiros, linkWhatsApp, formatarReais } from "../js/orcamento.js";
import { estadoDeQuery, estadoParaQuery, estadoInicial, sanitizar } from "../js/estado.js";

const zona = { id: "z", curto: "Z", precoIda: 40, precoIdaVolta: 75 };
const base = { tipo: "ida", veiculo: "carro", pax: 2, hora: "14:00", esperaHoras: 0, paradas: 0 };

test("carro, só ida, horário comercial = preço da zona", () => {
  const o = calcularOrcamento(base, zona, CONFIG);
  assert.equal(o.total, 40);
  assert.equal(o.linhas.length, 1);
});

test("ida e volta usa precoIdaVolta", () => {
  assert.equal(calcularOrcamento({ ...base, tipo: "idavolta" }, zona, CONFIG).total, 75);
});

test("van aplica multiplicador e arredonda para múltiplo de 5", () => {
  assert.equal(precoBase(zona, "van", "ida", CONFIG), 70); // 40 * 1.8 = 72 -> 70
});

test("faixas horárias: noturno, madrugada e dia", () => {
  assert.equal(faixaHoraria("22:00", CONFIG)?.id, "noturno");
  assert.equal(faixaHoraria("23:59", CONFIG)?.id, "noturno");
  assert.equal(faixaHoraria("00:00", CONFIG)?.id, "madrugada");
  assert.equal(faixaHoraria("04:59", CONFIG)?.id, "madrugada");
  assert.equal(faixaHoraria("05:00", CONFIG), null);
  assert.equal(faixaHoraria("21:59", CONFIG), null);
});

test("adicionais somam no total", () => {
  const o = calcularOrcamento({ ...base, hora: "02:00", esperaHoras: 2, paradas: 1 }, zona, CONFIG);
  // 40 + 30% (12 -> 10, arredondado p/ 5) + espera 2h*30 + 1 parada*15
  assert.equal(o.total, 40 + 10 + 60 + 15);
});

test("fora da área (zona null) => sem orçamento", () => {
  assert.equal(calcularOrcamento(base, null, CONFIG), null);
});

test("veículo por passageiros", () => {
  assert.equal(veiculoParaPassageiros(4, CONFIG).id, "carro");
  assert.equal(veiculoParaPassageiros(5, CONFIG).id, "van");
  assert.equal(veiculoParaPassageiros(9, CONFIG).id, "van_grande");
  assert.equal(veiculoParaPassageiros(16, CONFIG), null);
});

test("mensagem do WhatsApp contém destino, valor e link", () => {
  const estado = { ...estadoInicial(), ...base, data: "2026-12-20", destino: { nome: "Hotel X", bairro: "Centro", lat: -25.5, lng: -54.5 } };
  const orc = calcularOrcamento(estado, zona, CONFIG);
  const msg = montarMensagem({ estado, destino: estado.destino, zona, orcamento: orc, motorista: { nome: "Carlos" }, config: CONFIG, link: "https://x/y" });
  assert.match(msg, /Olá, Carlos!/);
  assert.match(msg, /Hotel X \(Centro\)/);
  assert.match(msg, /R\$ 40/);
  assert.match(msg, /20\/12\/2026 às 14:00/);
  assert.match(msg, /https:\/\/x\/y/);
});

test("mensagem fora da área pede orçamento", () => {
  const estado = { ...estadoInicial(), destino: { nome: "Hotel Y", bairro: "", lat: -25.6, lng: -54.7 } };
  const msg = montarMensagem({ estado, destino: estado.destino, zona: null, orcamento: null, motorista: null, config: CONFIG });
  assert.match(msg, /fora da área de preço fixo/);
});

test("linkWhatsApp limpa o número e codifica o texto", () => {
  assert.equal(linkWhatsApp("+55 (45) 99999-0001", "oi à"), "https://wa.me/5545999990001?text=oi%20%C3%A0");
});

test("formatarReais", () => {
  assert.equal(formatarReais(40), "R$ 40");
});

test("link compartilhável: ida e volta preserva o estado", () => {
  const e = { ...estadoInicial(), destino: { nome: "Taroba Hotel", bairro: "Centro", lat: -25.5432, lng: -54.5791 }, tipo: "idavolta", veiculo: "van", pax: 6, data: "2026-12-25", hora: "09:30", esperaHoras: 1, paradas: 2 };
  const r = estadoDeQuery("?" + estadoParaQuery(e));
  assert.deepEqual(r, { ...e, destino: { ...e.destino, lat: -25.5432, lng: -54.5791 } });
});

test("sanitizar descarta valores maliciosos ou inválidos", () => {
  const r = sanitizar({ lat: "abc", lng: "1", veiculo: "foguete", pax: "9999", tipo: "x", hora: "99:99", esperaHoras: "-3", paradas: "100" });
  assert.equal(r.destino, null);
  assert.equal(r.veiculo, "carro");
  assert.equal(r.pax, 40);
  assert.equal(r.tipo, "ida");
  assert.equal(r.esperaHoras, 0);
  assert.equal(r.paradas, CONFIG.adicionais.paradaExtra.max);
  assert.notEqual(r.hora, "99:99");
});
