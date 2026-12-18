// Renderização da interface (DOM). Todo texto vindo de fora passa por escaparHtml.
import { CONFIG } from "../data/config.js";
import { escaparHtml } from "./geo.js";
import { icone } from "./icones.js";
import { formatarReais, precoBase, veiculoPorId } from "./orcamento.js";

const $ = (id) => document.getElementById(id);

let timerToast = null;
export function toast(msg, ms = 3200) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => el.classList.add("hidden"), ms);
}

const iniciais = (nome) =>
  nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

export const rotuloIdioma = { pt: "Português", es: "Español", en: "English" };

// ---------- Busca ----------
export function renderResultadosBusca(el, { itens = [], carregando = false, erro = false }, aoEscolher) {
  if (!itens.length) {
    const msg = carregando
      ? `${icone("search")} Buscando endereço...`
      : erro
        ? "Sem conexão com o serviço de busca. Verifique a internet e tente de novo."
        : "Nenhum local encontrado. Tente outro nome de rua ou hotel.";
    el.innerHTML = `<div class="search-status">${msg}</div>`;
    return;
  }
  el.innerHTML = "";
  itens.forEach((lugar) => {
    const item = document.createElement("div");
    item.className = "search-item";
    item.setAttribute("role", "option");
    item.innerHTML = `${icone("pin")}<div><span class="search-item-title">${escaparHtml(lugar.nome)}</span><span class="search-item-sub">${escaparHtml(lugar.bairro)}</span></div>`;
    item.onclick = () => aoEscolher(lugar);
    el.appendChild(item);
  });
  if (erro) el.insertAdjacentHTML("beforeend", `<div class="search-status">Busca online indisponível: mostrando só locais salvos.</div>`);
}

// ---------- Chips de veículo ----------
export function renderChipsVeiculo(container, estado, aoEscolher) {
  container.innerHTML = CONFIG.veiculos.map((v) =>
    `<button type="button" class="chip${v.id === estado.veiculo ? " active" : ""}" data-v="${v.id}">${escaparHtml(v.nome)}<small>${escaparHtml(v.descricao)}</small></button>`
  ).join("");
  container.querySelectorAll(".chip").forEach((b) => (b.onclick = () => aoEscolher(b.dataset.v)));
}

// ---------- Card do destino ----------
export function renderCard({ estado, zona, orcamento, rota, foraDeCapacidade, linkCentral, aoEscolherVeiculo }) {
  const d = estado.destino;
  $("gmaps-dest-name").textContent = d.nome;
  $("gmaps-dest-sub").textContent = d.bairro || zona?.nome || "";

  // alertas
  const alertas = [];
  if (!zona) {
    alertas.push(`<div class="alerta aviso">${icone("alert")}<div>Fora da área de preço fixo. <a href="${linkCentral}" target="_blank" rel="noopener">Consulte o valor no WhatsApp</a>.</div></div>`);
  }
  if (zona?.aviso) alertas.push(`<div class="alerta aviso">${icone("globe")}<div>${escaparHtml(zona.aviso)}</div></div>`);
  if (foraDeCapacidade) {
    alertas.push(`<div class="alerta aviso">${icone("users")}<div>Mais de ${foraDeCapacidade} passageiros: valor sob consulta (pode precisar de mais de um veículo).</div></div>`);
  }
  if (rota?.estimada) alertas.push(`<div class="alerta info">${icone("info")}<div>Sem acesso ao serviço de rotas: distância e tempo aproximados.</div></div>`);
  $("card-alertas").innerHTML = alertas.join("");

  // métricas
  const pill = $("pill-preco");
  pill.classList.toggle("consulta", !orcamento);
  $("gmaps-price-label").textContent = !orcamento ? "ORÇAMENTO" : orcamento.linhas.length > 1 ? "TOTAL ESTIM." : "PREÇO FIXO";
  $("gmaps-price").textContent = orcamento ? formatarReais(orcamento.total) : "Consultar";
  $("gmaps-distance").textContent = rota ? `${rota.km.toFixed(1).replace(".", ",")} km` : "...";
  $("gmaps-duration").textContent = rota ? `~${rota.min} min` : "...";

  // tipo
  document.querySelectorAll("#seg-tipo button").forEach((b) => b.classList.toggle("active", b.dataset.tipo === estado.tipo));

  // opções
  $("out-pax").textContent = estado.pax;
  $("out-espera").textContent = estado.esperaHoras;
  $("out-paradas").textContent = estado.paradas;
  $("lbl-espera").textContent = `Espera (horas, +${CONFIG.adicionais.espera.minutosGratis} min grátis)`;
  if ($("in-data").value !== estado.data) $("in-data").value = estado.data;
  if ($("in-hora").value !== estado.hora) $("in-hora").value = estado.hora;
  const limites = { pax: [1, 40], esperaHoras: [0, CONFIG.adicionais.espera.maxHoras], paradas: [0, CONFIG.adicionais.paradaExtra.max] };
  document.querySelectorAll(".stepper").forEach((s) => {
    const [min, max] = limites[s.dataset.campo];
    const v = estado[s.dataset.campo];
    s.querySelector('[data-delta="-1"]').disabled = v <= min;
    s.querySelector('[data-delta="1"]').disabled = v >= max;
  });
  renderChipsVeiculo($("chips-veiculo-card"), estado, aoEscolherVeiculo);

  // detalhamento
  const bd = $("breakdown");
  if (orcamento && orcamento.linhas.length > 1) {
    bd.innerHTML = orcamento.linhas.map((l) => `<li><span>${escaparHtml(l.rotulo)}</span><span>${formatarReais(l.valor)}</span></li>`).join("")
      + `<li class="total"><span>Total</span><span>${formatarReais(orcamento.total)}</span></li>`;
    bd.classList.remove("hidden");
  } else {
    bd.classList.add("hidden");
  }
}

// ---------- Aba Motoristas ----------
export function renderMotoristas(container, { motoristas, estado, zona, orcamento, aoReservar }) {
  const d = estado.destino;
  const resumo = d
    ? `<div class="resumo-viagem">${icone("pin")} <strong>${escaparHtml(d.nome)}</strong><br>${
        orcamento ? `${formatarReais(orcamento.total)} • ${estado.tipo === "idavolta" ? "ida e volta" : "só ida"} • ${estado.pax} pax`
                  : "Fora da área de preço fixo: o motorista combina o valor com você."}</div>`
    : `<div class="resumo-viagem vazio">Escolha um destino no mapa para enviar o orçamento junto com a reserva, ou chame um motorista direto.</div>`;

  const lista = motoristas.filter((m) => m.ativo !== false).map((m) => {
    const v = veiculoPorId(m.veiculo, CONFIG);
    const comporta = v.capacidade >= estado.pax;
    return { m, v, comporta };
  }).sort((a, b) => Number(b.comporta) - Number(a.comporta));

  if (!lista.length) {
    container.innerHTML = resumo + `<div class="nota-vazia">Nenhum motorista cadastrado.</div>`;
    return;
  }

  container.innerHTML = resumo + lista.map(({ m, v, comporta }) => `
    <article class="motorista${comporta ? "" : " indisponivel"}">
      <div class="avatar">${m.foto ? `<img src="${escaparHtml(m.foto)}" alt="" loading="lazy">` : escaparHtml(iniciais(m.nome))}</div>
      <div class="motorista-corpo">
        <h3>${escaparHtml(m.nome)}</h3>
        <div class="modelo">${escaparHtml(m.modelo || v.nome)}</div>
        ${m.sobre ? `<div class="sobre">${escaparHtml(m.sobre)}</div>` : ""}
        <div class="tags">
          <span class="tag cap">${icone("users")} ${escaparHtml(v.descricao)}</span>
          ${(m.idiomas || []).map((i) => `<span class="tag">${escaparHtml(rotuloIdioma[i] || i)}</span>`).join("")}
        </div>
        <button class="btn-primary" data-id="${escaparHtml(m.id)}" ${comporta ? "" : "disabled"}>
          ${icone("chat")} ${comporta ? (d ? `Reservar com ${escaparHtml(m.nome.split(" ")[0])}` : "Chamar no WhatsApp") : `Não comporta ${estado.pax} pessoas`}
        </button>
      </div>
    </article>`).join("");

  container.querySelectorAll("button[data-id]").forEach((b) => {
    b.onclick = () => aoReservar(motoristas.find((m) => m.id === b.dataset.id));
  });
}

// ---------- Aba Preços ----------
export function renderPrecos(container, { zonas, estado, aoEscolherZona, aoMudarTipo, aoMudarVeiculo }) {
  const v = veiculoPorId(estado.veiculo, CONFIG);
  container.innerHTML = `
    <div class="segmented compacto" id="seg-tipo-sheet">
      <button data-tipo="ida" class="${estado.tipo === "ida" ? "active" : ""}">Só ida</button>
      <button data-tipo="idavolta" class="${estado.tipo === "idavolta" ? "active" : ""}">Ida e volta</button>
    </div>
    <div class="chips" id="chips-veiculo-sheet" style="margin-bottom:10px"></div>
    <div class="resumo-viagem vazio">Valores para <strong>${escaparHtml(v.nome)}</strong> saindo de ${escaparHtml(CONFIG.origem.nome)}. Toque em uma região para ver no mapa.</div>
    ${zonas.map((z) => `
      <button class="zona-item" data-id="${z.id}">
        <span class="dot" style="background:${z.cor}"></span>
        <span>
          <span class="zcod">${escaparHtml(z.codigo)}</span><br>
          <span class="znome">${escaparHtml(z.nome)}</span>
          <span class="zdesc">${escaparHtml(z.descricao)} • ${escaparHtml(z.tempo)}</span>
          ${z.aviso ? `<div class="zona-aviso">${escaparHtml(z.aviso)}</div>` : ""}
        </span>
        <span class="zpreco">${formatarReais(precoBase(z, estado.veiculo, estado.tipo, CONFIG))}<small>${estado.tipo === "idavolta" ? "ida e volta" : "só ida"}</small></span>
      </button>`).join("")}
    <p class="zdesc" style="margin-top:12px">Endereços fora dessas regiões têm valor sob consulta.</p>`;

  container.querySelectorAll("#seg-tipo-sheet button").forEach((b) => (b.onclick = () => aoMudarTipo(b.dataset.tipo)));
  renderChipsVeiculo(container.querySelector("#chips-veiculo-sheet"), estado, aoMudarVeiculo);
  container.querySelectorAll(".zona-item").forEach((b) => (b.onclick = () => aoEscolherZona(zonas.find((z) => z.id === b.dataset.id))));
}
