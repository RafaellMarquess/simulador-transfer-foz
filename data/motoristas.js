// Motoristas parceiros. OS DADOS ABAIXO SÃO EXEMPLOS FICTÍCIOS: troque pelos motoristas reais.
//
//  id          identificador único (sem espaços)
//  nome        nome exibido
//  whatsapp    55 + DDD + número, só dígitos (a reserva é enviada para este número)
//  veiculo     id de um veículo de data/config.js ("carro", "van", "van_grande")
//  modelo      modelo/cor do veículo (texto livre)
//  idiomas     "pt", "es", "en"
//  foto        (opcional) caminho da foto, ex.: "fotos/carlos.jpg". Sem foto mostra as iniciais.
//  sobre       frase curta (opcional)
//  ativo       false = não aparece na lista
export const MOTORISTAS = [
  {
    id: "m1",
    nome: "Carlos Silva",
    whatsapp: "5545999990001",
    veiculo: "carro",
    modelo: "Sedan prata • ar-condicionado",
    idiomas: ["pt", "es"],
    sobre: "Atende aeroporto e Ponte da Amizade.",
    ativo: true,
  },
  {
    id: "m2",
    nome: "Marcos Oliveira",
    whatsapp: "5545999990002",
    veiculo: "carro",
    modelo: "SUV preto • porta-malas grande",
    idiomas: ["pt", "en"],
    sobre: "Especialista em passeios e Cataratas.",
    ativo: true,
  },
  {
    id: "m3",
    nome: "Ana Souza",
    whatsapp: "5545999990003",
    veiculo: "van",
    modelo: "Van branca • 8 lugares",
    idiomas: ["pt", "es", "en"],
    sobre: "Grupos e famílias.",
    ativo: true,
  },
  {
    id: "m4",
    nome: "Ricardo Gomes",
    whatsapp: "5545999990004",
    veiculo: "van_grande",
    modelo: "Van executiva • 15 lugares",
    idiomas: ["pt"],
    sobre: "Excursões e grupos grandes.",
    ativo: true,
  },
];
