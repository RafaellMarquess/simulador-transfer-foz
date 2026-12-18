// Ponto de entrada: liga estado, mapa, busca, card e painel de motoristas/preços.
import { CONFIG } from "../data/config.js";
import { ZONAS_GEOJSON } from "../data/zonas.js";
import { MOTORISTAS } from "../data/motoristas.js";
import { LOCAIS_POPULARES } from "../data/locais.js";
import { carregarZonas, zonaPorCoordenada } from "./geo.js";
import { calcularOrcamento, formatarReais, linkWhatsApp, montarMensagem, precoBase, veiculoParaPassageiros, veiculoPorId } from "./orcamento.js";
import { estadoDeQuery, estadoInicial, horaAgora, dataHoje, lerCache, linkCompartilhavel, salvarCache, estadoParaQuery } from "./estado.js";
import { buscarOnline, filtrarLocais } from "./busca.js";
import { calcularRota } from "./rota.js";
import { criarMapa } from "./mapa.js";
import { renderCard, renderMotoristas, renderPrecos, renderResultadosBusca, toast } from "./ui.js";

const $ = (id) => document.getElementById(id);
const zonas = carregarZonas(ZONAS_GEOJSON);
const maiorCapacidade = Math.max(...CONFIG.veiculos.map((v) => v.capacidade));

let estado = estadoInicial();
let rota = null;
let abortRota = null;
let abaAberta = null; // "motoristas" | "precos" | null

const mapa = criarMapa({
  zonas,
  aoClicarZona: (z) => {
    mapa.destacarZona(z.id);
    toast(`${z.curto}: ${formatarReais(precoBase(z, estado.veiculo, estado.tipo, CONFIG))}${z.internacional ? " • exige passaporte" : ""}`);
  },
  aoArrastar: () => $("search-results").classList.add("hidden"),
});

// ---------- cálculo derivado ----------
const zonaAtual = () => (estado.destino ? zonaPorCoordenada(estado.destino.lat, estado.destino.lng, zonas) : null);
const foraDeCapacidade = () => (estado.pax > maiorCapacidade ? maiorCapacidade : 0);
const orcamentoAtual = (zona) => (foraDeCapacidade() ? null : calcularOrcamento(estado, zona, CONFIG));
const linkCentral = () => linkWhatsApp(CONFIG.negocio.whatsapp, montarMensagem({
  estado, destino: estado.destino, zona: zonaAtual(), orcamento: null, motorista: null, config: CONFIG, link: linkCompartilhavel(estado),
}));

function paddingMapa() {
  const card = $("gmaps-card");
  const h = card.classList.contains("hidden") ? 0 : Math.min(card.offsetHeight, window.innerHeight * 0.55);
  return { paddingTopLeft: [40, 150], paddingBottomRight: [40, h + 24] };
}

// ---------- atualização central ----------
function atualizar() {
  const zona = zonaAtual();
  const orcamento = orcamentoAtual(zona);

  const textos = {};
  zonas.forEach((z) => (textos[z.id] = formatarReais(precoBase(z, estado.veiculo, estado.tipo, CONFIG))));
  mapa.atualizarEtiquetas(textos);
  mapa.destacarZona(zona?.id ?? null);

  if (estado.destino) {
    renderCard({ estado, zona, orcamento, rota, foraDeCapacidade: foraDeCapacidade(), linkCentral: linkCentral(), aoEscolherVeiculo: escolherVeiculo });
  }
  renderAba();
  salvarCache(estado);
  try {
    history.replaceState(null, "", estado.destino ? `?${estadoParaQuery(estado)}` : location.pathname);
  } catch { /* ambiente sem history (ex.: file://) */ }
}

// ---------- ações sobre o estado ----------
function escolherVeiculo(id) {
  estado.veiculo = id;
  const cap = veiculoPorId(id, CONFIG).capacidade;
  if (estado.pax > cap && estado.pax <= maiorCapacidade) estado.pax = cap;
  atualizar();
}

function mudarCampo(campo, delta) {
  const max = { pax: 40, esperaHoras: CONFIG.adicionais.espera.maxHoras, paradas: CONFIG.adicionais.paradaExtra.max }[campo];
  const min = campo === "pax" ? 1 : 0;
  estado[campo] = Math.min(max, Math.max(min, estado[campo] + delta));
  if (campo === "pax") {
    const atual = veiculoPorId(estado.veiculo, CONFIG);
    if (estado.pax > atual.capacidade) {
      estado.veiculo = (veiculoParaPassageiros(estado.pax, CONFIG) || CONFIG.veiculos.at(-1)).id;
    }
  }
  atualizar();
}

function mudarTipo(tipo) {
  estado.tipo = tipo;
  atualizar();
}

// ---------- destino ----------
async function definirDestino(destino, { enquadrar = true } = {}) {
  estado.destino = destino;
  rota = null;
  $("input-search").value = destino.nome;
  $("btn-clear-search").classList.remove("hidden");
  $("search-results").classList.add("hidden");

  const zona = zonaAtual();
  mapa.mostrarDestino(destino.lat, destino.lng, !zona);
  $("gmaps-card").classList.remove("hidden");
  atualizar();

  abortRota?.abort();
  abortRota = new AbortController();
  const minhaRota = abortRota;
  try {
    const r = await calcularRota(CONFIG.origem.coords, [destino.lat, destino.lng], minhaRota.signal);
    if (minhaRota !== abortRota) return; // chegou outra seleção
    rota = r;
    mapa.desenharRota(r.geometria);
    atualizar();
  } catch (e) {
    if (e.name !== "AbortError") console.error(e);
    return;
  }
  if (enquadrar) mapa.enquadrar(destino.lat, destino.lng, paddingMapa());
}

function limparDestino() {
  abortRota?.abort();
  estado.destino = null;
  rota = null;
  $("input-search").value = "";
  $("btn-clear-search").classList.add("hidden");
  $("search-results").classList.add("hidden");
  $("gmaps-card").classList.add("hidden");
  mapa.limparDestino();
  atualizar();
}

// ---------- busca ----------
let timerBusca = null;
let abortBusca = null;
const campoBusca = $("input-search");
const listaBusca = $("search-results");

function mostrarSugestoes() {
  if (!LOCAIS_POPULARES.length) { listaBusca.classList.add("hidden"); return; }
  listaBusca.classList.remove("hidden");
  renderResultadosBusca(listaBusca, { itens: LOCAIS_POPULARES.slice(0, 5) }, definirDestino);
}

campoBusca.addEventListener("focus", () => { if (campoBusca.value.trim().length < 2) mostrarSugestoes(); });

campoBusca.addEventListener("input", () => {
  const termo = campoBusca.value.trim();
  $("btn-clear-search").classList.toggle("hidden", !termo);
  clearTimeout(timerBusca);
  abortBusca?.abort();
  if (termo.length < 2) { mostrarSugestoes(); return; }

  const locais = filtrarLocais(LOCAIS_POPULARES, termo);
  listaBusca.classList.remove("hidden");
  renderResultadosBusca(listaBusca, { itens: locais, carregando: true }, definirDestino);

  timerBusca = setTimeout(async () => {
    abortBusca = new AbortController();
    const meu = abortBusca;
    try {
      const { itens, falhou } = await buscarOnline(termo, locais, meu.signal);
      if (meu !== abortBusca) return;
      renderResultadosBusca(listaBusca, { itens, erro: falhou }, definirDestino);
    } catch (e) {
      if (e.name !== "AbortError") renderResultadosBusca(listaBusca, { itens: locais, erro: true }, definirDestino);
    }
  }, 300);
});

$("btn-clear-search").onclick = limparDestino;
$("btn-close-gmaps").onclick = limparDestino;

// Minha localização
$("btn-locate").onclick = () => {
  if (!navigator.geolocation) { toast("Seu navegador não permite usar a localização."); return; }
  const btn = $("btn-locate");
  btn.classList.add("carregando");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      btn.classList.remove("carregando");
      definirDestino({ nome: "Minha localização", bairro: "Localização atual", lat: pos.coords.latitude, lng: pos.coords.longitude });
    },
    (err) => {
      btn.classList.remove("carregando");
      toast(err.code === 1 ? "Permita o acesso à localização para usar este botão." : "Não consegui obter sua localização.");
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
  );
};

// ---------- controles do card ----------
document.querySelectorAll("#seg-tipo button").forEach((b) => (b.onclick = () => mudarTipo(b.dataset.tipo)));
document.querySelectorAll(".stepper").forEach((s) => {
  s.querySelectorAll("button").forEach((b) => (b.onclick = () => mudarCampo(s.dataset.campo, Number(b.dataset.delta))));
});
$("in-data").addEventListener("change", (e) => { estado.data = e.target.value || dataHoje(); atualizar(); });
$("in-hora").addEventListener("change", (e) => { estado.hora = e.target.value || horaAgora(); atualizar(); });

$("btn-toggle-route").onclick = function () {
  this.classList.toggle("active", mapa.alternarRota());
};

$("btn-compartilhar").onclick = async () => {
  const url = linkCompartilhavel(estado);
  const zona = zonaAtual();
  const orc = orcamentoAtual(zona);
  const texto = `Transfer para ${estado.destino.nome}${orc ? `: ${formatarReais(orc.total)}` : ""}`;
  try {
    if (navigator.share) { await navigator.share({ title: CONFIG.negocio.nome, text: texto, url }); return; }
    await navigator.clipboard.writeText(url);
    toast("Link do orçamento copiado!");
  } catch (e) {
    if (e.name !== "AbortError") toast("Não foi possível compartilhar. Copie o endereço da página.");
  }
};

// ---------- painel Motoristas / Preços ----------
function abrirAba(aba) {
  abaAberta = aba;
  $("sheet").classList.remove("hidden");
  $("sheet-backdrop").classList.remove("hidden");
  renderAba();
}
function fecharAba() {
  abaAberta = null;
  $("sheet").classList.add("hidden");
  $("sheet-backdrop").classList.add("hidden");
}

function renderAba() {
  if (!abaAberta) return;
  document.querySelectorAll(".tabs [role='tab']").forEach((t) => {
    const ativa = t.dataset.aba === abaAberta;
    t.classList.toggle("active", ativa);
    t.setAttribute("aria-selected", String(ativa));
  });
  const el = $("sheet-conteudo");
  const scroll = el.scrollTop;
  if (abaAberta === "motoristas") {
    const zona = zonaAtual();
    renderMotoristas(el, { motoristas: MOTORISTAS, estado, zona, orcamento: orcamentoAtual(zona), aoReservar: reservar });
  } else {
    renderPrecos(el, {
      zonas, estado,
      aoMudarTipo: mudarTipo,
      aoMudarVeiculo: escolherVeiculo,
      aoEscolherZona: (z) => {
        fecharAba();
        mapa.destacarZona(z.id);
        mapa.focarZona(z.id, paddingMapa());
      },
    });
  }
  el.scrollTop = scroll;
}

function reservar(motorista) {
  if (!motorista) return;
  const zona = zonaAtual();
  const texto = montarMensagem({
    estado, destino: estado.destino, zona, orcamento: orcamentoAtual(zona),
    motorista, config: CONFIG, link: estado.destino ? linkCompartilhavel(estado) : null,
  });
  window.open(linkWhatsApp(motorista.whatsapp, texto), "_blank", "noopener");
}

$("btn-abrir-motoristas").onclick = () => abrirAba("motoristas");
$("btn-abrir-precos").onclick = () => abrirAba("precos");
$("btn-reservar").onclick = () => abrirAba("motoristas");
$("btn-close-sheet").onclick = fecharAba;
$("sheet-backdrop").onclick = fecharAba;
document.querySelectorAll(".tabs [role='tab']").forEach((t) => (t.onclick = () => abrirAba(t.dataset.aba)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharAba(); });

// ---------- inicialização ----------
const doLink = estadoDeQuery(location.search);
const inicial = doLink || lerCache();
if (inicial) {
  estado = inicial;
  if (estado.destino) definirDestino(estado.destino, { enquadrar: true });
}
atualizar();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
