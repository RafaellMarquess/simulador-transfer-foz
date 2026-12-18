// Cálculo de preço e mensagem de reserva. Funções puras, testáveis com `npm test`.

export function formatarReais(valor) {
  const inteiro = Number.isInteger(valor);
  return "R$ " + valor.toLocaleString("pt-BR", {
    minimumFractionDigits: inteiro ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function arredondar(valor, passo) {
  return passo > 0 ? Math.round(valor / passo) * passo : valor;
}

export function horaParaNumero(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || "");
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  return h < 24 && min < 60 ? h + min / 60 : null;
}

export function faixaHoraria(hhmm, config) {
  const h = horaParaNumero(hhmm);
  if (h === null) return null;
  return config.adicionais.faixasHorarias.find((f) => h >= f.de && h < f.ate) || null;
}

export function veiculoPorId(id, config) {
  return config.veiculos.find((v) => v.id === id) || config.veiculos[0];
}

// Menor veículo que comporta N passageiros (ou null se nenhum comporta).
export function veiculoParaPassageiros(pax, config) {
  return [...config.veiculos]
    .sort((a, b) => a.capacidade - b.capacidade)
    .find((v) => v.capacidade >= pax) || null;
}

// Preço de uma zona para veículo + tipo, sem adicionais (usado nas etiquetas do mapa e na tabela).
export function precoBase(zona, veiculoId, tipo, config) {
  const veiculo = veiculoPorId(veiculoId, config);
  const base = tipo === "idavolta" ? zona.precoIdaVolta : zona.precoIda;
  return arredondar(base * veiculo.multiplicador, config.arredondarPara);
}

// Orçamento completo. Retorna null quando não há zona (fora da área de preço fixo).
export function calcularOrcamento(e, zona, config) {
  if (!zona) return null;
  const veiculo = veiculoPorId(e.veiculo, config);
  const base = precoBase(zona, e.veiculo, e.tipo, config);
  const linhas = [{
    id: "base",
    rotulo: `${veiculo.nome} • ${e.tipo === "idavolta" ? "ida e volta" : "só ida"}`,
    valor: base,
  }];

  const faixa = faixaHoraria(e.hora, config);
  if (faixa) {
    linhas.push({
      id: faixa.id,
      rotulo: `${faixa.nome} (+${faixa.percentual}%)`,
      valor: arredondar((base * faixa.percentual) / 100, config.arredondarPara),
    });
  }
  if (e.esperaHoras > 0) {
    linhas.push({
      id: "espera",
      rotulo: `Espera ${e.esperaHoras}h`,
      valor: e.esperaHoras * config.adicionais.espera.valorPorHora,
    });
  }
  if (e.paradas > 0) {
    linhas.push({
      id: "paradas",
      rotulo: `${e.paradas} ${e.paradas === 1 ? "parada extra" : "paradas extras"}`,
      valor: e.paradas * config.adicionais.paradaExtra.valor,
    });
  }
  return { linhas, total: linhas.reduce((s, l) => s + l.valor, 0), veiculo };
}

function dataBR(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

// Mensagem de WhatsApp. `motorista` é opcional; `link` é o link compartilhável do orçamento.
export function montarMensagem({ estado, destino, zona, orcamento, motorista, config, link }) {
  const veiculo = veiculoPorId(estado.veiculo, config);
  const o = config.origem;
  const linhas = [motorista ? `Olá, ${motorista.nome}! Gostaria de reservar um transfer:` : "Olá! Gostaria de reservar um transfer:", ""];
  linhas.push(`• Saída: ${o.nome} (${o.complemento})`);

  if (destino) {
    linhas.push(`• Destino: ${destino.nome}${destino.bairro ? ` (${destino.bairro})` : ""}`);
    linhas.push(`• Tipo: ${estado.tipo === "idavolta" ? "Ida e volta" : "Só ida"}`);
  }
  linhas.push(`• Passageiros: ${estado.pax} (${veiculo.nome})`);
  const quando = [dataBR(estado.data), estado.hora].filter(Boolean).join(" às ");
  if (quando) linhas.push(`• Quando: ${quando}`);
  if (estado.esperaHoras > 0) linhas.push(`• Espera: ${estado.esperaHoras}h`);
  if (estado.paradas > 0) linhas.push(`• Paradas extras: ${estado.paradas}`);

  if (destino && orcamento) {
    linhas.push(`• Valor estimado: ${formatarReais(orcamento.total)}`);
  } else if (destino && !zona) {
    linhas.push("• Destino fora da área de preço fixo: preciso de orçamento.");
  }
  if (zona?.internacional) linhas.push("• Viagem internacional (documentos conferidos)");
  if (link) linhas.push("", `Detalhes: ${link}`);
  return linhas.join("\n");
}

export function linkWhatsApp(numero, texto) {
  return `https://wa.me/${String(numero).replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
}
