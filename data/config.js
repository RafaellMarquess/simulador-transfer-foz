// Configurações gerais do negócio. TODOS os valores abaixo são EXEMPLOS: ajuste para a sua operação.
export const CONFIG = {
  negocio: {
    nome: "Transfer Foz",
    // Central de reservas (usada para "Consultar no WhatsApp" quando não há motorista escolhido).
    whatsapp: "5545999999999", // 55 + DDD + número, só dígitos
  },

  // Ponto de embarque fixo
  origem: {
    nome: "Travessa Augusto dos Anjos",
    complemento: "Ponte da Amizade",
    coords: [-25.5103, -54.5960],
  },

  // Os preços das zonas (data/zonas.js) valem para o veículo de multiplicador 1.
  veiculos: [
    { id: "carro", nome: "Carro", capacidade: 4, multiplicador: 1.0, descricao: "Até 4 passageiros" },
    { id: "van", nome: "Van", capacidade: 8, multiplicador: 1.8, descricao: "Até 8 passageiros" },
    { id: "van_grande", nome: "Van grande", capacidade: 15, multiplicador: 2.6, descricao: "Até 15 passageiros" },
  ],

  // Arredonda o preço por veículo para múltiplos deste valor (R$)
  arredondarPara: 5,

  adicionais: {
    // Percentual sobre o valor base (já com veículo). Faixas em horas 0-24; "de" inclusive, "ate" exclusive.
    faixasHorarias: [
      { id: "noturno", nome: "Tarifa noturna", de: 22, ate: 24, percentual: 15 },
      { id: "madrugada", nome: "Tarifa de madrugada", de: 0, ate: 5, percentual: 30 },
    ],
    espera: { nome: "Espera", valorPorHora: 30, minutosGratis: 15, maxHoras: 6 },
    paradaExtra: { nome: "Parada extra", valor: 15, max: 5 },
  },
};
