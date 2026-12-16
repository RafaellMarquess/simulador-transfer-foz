const CONFIG_INICIAL = {
  whatsapp: "5545999999999", // Coloque seu número real (55 + DDD + número)
  zonas: [
    {
      id: "zona_centro",
      codigo: "ZONA 1 • CENTRO / PONTE",
      curto: "Centro / Ponte",
      nome: "Centro / Vila Portes / Ponte da Amizade",
      descricao: "Hotéis do Centro, Ponte da Amizade, JL Shopping, Av. Brasil",
      tempo: "~8-15 min",
      cor: "#10b981",
      precoIda: 40,
      precoIdaVolta: 75,
      centroEtiqueta: [-25.526, -54.588],
      coords: [
        [-25.505, -54.602],
        [-25.505, -54.574],
        [-25.546, -54.574],
        [-25.546, -54.596]
      ]
    },
    {
      id: "zona_maracana_campos",
      codigo: "ZONA 2 • ANEL CENTRAL",
      curto: "Vila Maracanã / Campos",
      nome: "Vila Maracanã / Campos do Iguaçu / Parque Presidente",
      descricao: "Região da Av. República Argentina, Rodoviária, Parque Presidente",
      tempo: "~10-16 min",
      cor: "#14b8a6",
      precoIda: 40,
      precoIdaVolta: 75,
      centroEtiqueta: [-25.524, -54.562],
      coords: [
        [-25.505, -54.574],
        [-25.505, -54.552],
        [-25.546, -54.552],
        [-25.546, -54.574]
      ]
    },
    {
      id: "zona_portal_br277",
      codigo: "ZONA 3 • PORTAL / BR-277",
      curto: "Portal / Morumbi / BR-277",
      nome: "Portal da Foz / Morumbi / Eixo BR-277",
      descricao: "Bairros ao longo da BR-277, Portal da Foz, Jardim São Paulo",
      tempo: "~12-18 min",
      cor: "#eab308",
      precoIda: 50,
      precoIdaVolta: 95,
      centroEtiqueta: [-25.524, -54.536],
      coords: [
        [-25.502, -54.552],
        [-25.502, -54.518],
        [-25.546, -54.518],
        [-25.546, -54.552]
      ]
    },
    {
      id: "zona_marco",
      codigo: "ZONA 4 • SUL / MARCO",
      curto: "Marco 3 Fronteiras",
      nome: "Marco das Três Fronteiras / Porto Meira",
      descricao: "Marco das 3 Fronteiras, Roda Gigante Yup Star, Vila Yolanda Sul",
      tempo: "~15-20 min",
      cor: "#3b82f6",
      precoIda: 55,
      precoIdaVolta: 100,
      centroEtiqueta: [-25.568, -54.582],
      coords: [
        [-25.546, -54.596],
        [-25.546, -54.568],
        [-25.591, -54.568],
        [-25.591, -54.592]
      ]
    },
    {
      id: "zona_leste_60",
      codigo: "ZONA 5 • SETOR LESTE",
      curto: "Morumbi Leste / Felipe Wandscheer",
      nome: "Av. Felipe Wandscheer / Morumbi / Perimetral",
      descricao: "Condomínios e bairros da região Leste, Av. Felipe Wandscheer",
      tempo: "~15-22 min",
      cor: "#f97316",
      precoIda: 60,
      precoIdaVolta: 110,
      centroEtiqueta: [-25.542, -54.525],
      coords: [
        [-25.518, -54.518],
        [-25.518, -54.498],
        [-25.564, -54.498],
        [-25.564, -54.552],
        [-25.546, -54.552],
        [-25.546, -54.518]
      ]
    },
    {
      id: "zona_itaipu",
      codigo: "ZONA 6 • NORTE / ITAIPU",
      curto: "Itaipu / Vila A",
      nome: "Região Norte • Itaipu Binacional / Vila A / Gramadão",
      descricao: "Usina de Itaipu, Vila A, Gramadão, Templo Budista",
      tempo: "~18-25 min",
      cor: "#8b5cf6",
      precoIda: 65,
      precoIdaVolta: 120,
      centroEtiqueta: [-25.475, -54.575],
      coords: [
        [-25.435, -54.600],
        [-25.435, -54.552],
        [-25.505, -54.552],
        [-25.505, -54.602]
      ]
    },
    {
      id: "zona_cataratas_corredor",
      codigo: "ZONA 7 • AV. DAS CATARATAS",
      curto: "Av. das Cataratas",
      nome: "Corredor Turístico • Av. das Cataratas / Vila Carimã",
      descricao: "Resorts da Av. das Cataratas (Bourbon, Vivaz, Wish, Rafain), Blue Park",
      tempo: "~18-25 min",
      cor: "#f59e0b",
      precoIda: 75,
      precoIdaVolta: 140,
      centroEtiqueta: [-25.568, -54.542],
      coords: [
        [-25.546, -54.568],
        [-25.546, -54.552],
        [-25.564, -54.552],
        [-25.564, -54.512],
        [-25.588, -54.512],
        [-25.588, -54.568]
      ]
    },
    {
      id: "zona_tres_lagoas",
      codigo: "ZONA 8 • TRÊS LAGOAS / NORDESTE",
      curto: "Três Lagoas / BR-277 Leste",
      nome: "Três Lagoas / Lagoas / Saída BR-277",
      descricao: "Região de Três Lagoas, Lagoas, Condomínios BR-277 Leste",
      tempo: "~20-28 min",
      cor: "#6366f1",
      precoIda: 85,
      precoIdaVolta: 160,
      centroEtiqueta: [-25.485, -54.515],
      coords: [
        [-25.455, -54.552],
        [-25.455, -54.475],
        [-25.518, -54.475],
        [-25.518, -54.552]
      ]
    },
    {
      id: "zona_aeroporto",
      codigo: "ZONA 9 • AEROPORTO / PARQUE",
      curto: "Aeroporto / Cataratas",
      nome: "Aeroporto (IGU) / Cataratas BR / Parque das Aves",
      descricao: "Aeroporto Internacional, Parque das Aves, Entrada Cataratas do Iguaçu",
      tempo: "~25-35 min",
      cor: "#ec4899",
      precoIda: 110,
      precoIdaVolta: 200,
      centroEtiqueta: [-25.605, -54.485],
      coords: [
        [-25.588, -54.525],
        [-25.588, -54.455],
        [-25.630, -54.455],
        [-25.630, -54.525]
      ]
    },
    {
      id: "zona_argentina",
      codigo: "INTERNACIONAL • ARGENTINA",
      curto: "Feirinha Argentina",
      nome: "Feirinha de Puerto Iguazú (Argentina)",
      descricao: "Bate-volta com espera combinada • Necessário RG (menos de 10 anos) ou Passaporte",
      tempo: "~30-45 min (aduana)",
      cor: "#06b6d4",
      precoIda: 140,
      precoIdaVolta: 180,
      centroEtiqueta: [-25.604, -54.568],
      coords: [
        [-25.593, -54.588],
        [-25.593, -54.550],
        [-25.618, -54.550],
        [-25.618, -54.588]
      ]
    }
  ]
};

// Lista rápida com coordenadas reais verificadas no mapa de Foz do Iguaçu
const LOCAIS_POPULARES = [];