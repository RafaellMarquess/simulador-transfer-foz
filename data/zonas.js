// Zonas de preço fixo — FeatureCollection GeoJSON (coordenadas em [lng, lat]).
// Cada zona é um polígono em "features"; as propriedades guardam preços e textos.
//
// COMO EDITAR
//  - Preços/textos: altere "precoIda" / "precoIdaVolta" (valor para CARRO, até 4 passageiros).
//  - Formas: cole este objeto em https://geojson.io, ajuste os polígonos e copie de volta.
//  - Regra: as zonas NÃO podem se sobrepor. Rode `npm test` para validar.
//  - Ponto fora de todas as zonas = "Fora da área de preço fixo" (orçamento pelo WhatsApp).
//  - "etiqueta": [lat, lng] onde aparece o preço no mapa (opcional; senão usa o centro).
//  - Ver tools/baixar-bairros-osm.mjs para trazer limites reais de bairros do OpenStreetMap.
export const ZONAS_GEOJSON = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "id": "zona_centro",
        "codigo": "ZONA 1 • CENTRO / PONTE",
        "curto": "Centro / Ponte",
        "nome": "Centro / Vila Portes / Ponte da Amizade",
        "descricao": "Hotéis do Centro, Ponte da Amizade, JL Shopping, Av. Brasil",
        "tempo": "~8-15 min",
        "cor": "#10b981",
        "precoIda": 40,
        "precoIdaVolta": 75,
        "etiqueta": [
          -25.526,
          -54.588
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.602,
              -25.505
            ],
            [
              -54.574,
              -25.505
            ],
            [
              -54.574,
              -25.546
            ],
            [
              -54.596,
              -25.546
            ],
            [
              -54.602,
              -25.505
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_maracana_campos",
        "codigo": "ZONA 2 • ANEL CENTRAL",
        "curto": "Vila Maracanã / Campos",
        "nome": "Vila Maracanã / Campos do Iguaçu / Parque Presidente",
        "descricao": "Região da Av. República Argentina, Rodoviária, Parque Presidente",
        "tempo": "~10-16 min",
        "cor": "#14b8a6",
        "precoIda": 40,
        "precoIdaVolta": 75,
        "etiqueta": [
          -25.524,
          -54.563
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.574,
              -25.505
            ],
            [
              -54.552,
              -25.505
            ],
            [
              -54.552,
              -25.546
            ],
            [
              -54.574,
              -25.546
            ],
            [
              -54.574,
              -25.505
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_portal_br277",
        "codigo": "ZONA 3 • PORTAL / BR-277",
        "curto": "Portal / Morumbi / BR-277",
        "nome": "Portal da Foz / Morumbi / Eixo BR-277",
        "descricao": "Bairros ao longo da BR-277, Portal da Foz, Jardim São Paulo",
        "tempo": "~12-18 min",
        "cor": "#eab308",
        "precoIda": 50,
        "precoIdaVolta": 95,
        "etiqueta": [
          -25.528,
          -54.535
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.552,
              -25.51
            ],
            [
              -54.518,
              -25.51
            ],
            [
              -54.518,
              -25.546
            ],
            [
              -54.552,
              -25.546
            ],
            [
              -54.552,
              -25.51
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_marco",
        "codigo": "ZONA 4 • SUL / MARCO",
        "curto": "Marco 3 Fronteiras",
        "nome": "Marco das Três Fronteiras / Porto Meira",
        "descricao": "Marco das 3 Fronteiras, Roda Gigante Yup Star, Vila Yolanda Sul",
        "tempo": "~15-20 min",
        "cor": "#3b82f6",
        "precoIda": 55,
        "precoIdaVolta": 100,
        "etiqueta": [
          -25.568,
          -54.582
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.596,
              -25.546
            ],
            [
              -54.568,
              -25.546
            ],
            [
              -54.568,
              -25.591
            ],
            [
              -54.592,
              -25.591
            ],
            [
              -54.596,
              -25.546
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_leste_60",
        "codigo": "ZONA 5 • SETOR LESTE",
        "curto": "Morumbi Leste / Felipe Wandscheer",
        "nome": "Av. Felipe Wandscheer / Morumbi / Perimetral",
        "descricao": "Condomínios e bairros da região Leste, Av. Felipe Wandscheer",
        "tempo": "~15-22 min",
        "cor": "#f97316",
        "precoIda": 60,
        "precoIdaVolta": 110,
        "etiqueta": [
          -25.54,
          -54.507
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.518,
              -25.518
            ],
            [
              -54.498,
              -25.518
            ],
            [
              -54.498,
              -25.564
            ],
            [
              -54.552,
              -25.564
            ],
            [
              -54.552,
              -25.546
            ],
            [
              -54.518,
              -25.546
            ],
            [
              -54.518,
              -25.518
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_itaipu",
        "codigo": "ZONA 6 • NORTE / ITAIPU",
        "curto": "Itaipu / Vila A",
        "nome": "Região Norte • Itaipu Binacional / Vila A / Gramadão",
        "descricao": "Usina de Itaipu, Vila A, Gramadão, Templo Budista",
        "tempo": "~18-25 min",
        "cor": "#8b5cf6",
        "precoIda": 65,
        "precoIdaVolta": 120,
        "etiqueta": [
          -25.47,
          -54.577
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.602,
              -25.435
            ],
            [
              -54.552,
              -25.435
            ],
            [
              -54.552,
              -25.505
            ],
            [
              -54.602,
              -25.505
            ],
            [
              -54.602,
              -25.435
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_cataratas_corredor",
        "codigo": "ZONA 7 • AV. DAS CATARATAS",
        "curto": "Av. das Cataratas",
        "nome": "Corredor Turístico • Av. das Cataratas / Vila Carimã",
        "descricao": "Resorts da Av. das Cataratas (Bourbon, Vivaz, Wish, Rafain), Blue Park",
        "tempo": "~18-25 min",
        "cor": "#f59e0b",
        "precoIda": 75,
        "precoIdaVolta": 140,
        "etiqueta": [
          -25.575,
          -54.54
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.568,
              -25.546
            ],
            [
              -54.552,
              -25.546
            ],
            [
              -54.552,
              -25.564
            ],
            [
              -54.512,
              -25.564
            ],
            [
              -54.512,
              -25.588
            ],
            [
              -54.568,
              -25.588
            ],
            [
              -54.568,
              -25.546
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_tres_lagoas",
        "codigo": "ZONA 8 • TRÊS LAGOAS / NORDESTE",
        "curto": "Três Lagoas / BR-277 Leste",
        "nome": "Três Lagoas / Lagoas / Saída BR-277",
        "descricao": "Região de Três Lagoas, Lagoas, Condomínios BR-277 Leste",
        "tempo": "~20-28 min",
        "cor": "#6366f1",
        "precoIda": 85,
        "precoIdaVolta": 160,
        "etiqueta": [
          -25.485,
          -54.515
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.552,
              -25.455
            ],
            [
              -54.475,
              -25.455
            ],
            [
              -54.475,
              -25.518
            ],
            [
              -54.518,
              -25.518
            ],
            [
              -54.518,
              -25.51
            ],
            [
              -54.552,
              -25.51
            ],
            [
              -54.552,
              -25.455
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_aeroporto",
        "codigo": "ZONA 9 • AEROPORTO / PARQUE",
        "curto": "Aeroporto / Cataratas",
        "nome": "Aeroporto (IGU) / Cataratas BR / Parque das Aves",
        "descricao": "Aeroporto Internacional, Parque das Aves, Entrada Cataratas do Iguaçu",
        "tempo": "~25-35 min",
        "cor": "#ec4899",
        "precoIda": 110,
        "precoIdaVolta": 200,
        "etiqueta": [
          -25.609,
          -54.49
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.525,
              -25.588
            ],
            [
              -54.455,
              -25.588
            ],
            [
              -54.455,
              -25.63
            ],
            [
              -54.525,
              -25.63
            ],
            [
              -54.525,
              -25.588
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": {
        "id": "zona_argentina",
        "codigo": "INTERNACIONAL • ARGENTINA",
        "curto": "Feirinha Argentina",
        "nome": "Feirinha de Puerto Iguazú (Argentina)",
        "descricao": "Bate-volta com espera combinada",
        "tempo": "~30-45 min (aduana)",
        "cor": "#06b6d4",
        "precoIda": 140,
        "precoIdaVolta": 180,
        "internacional": true,
        "aviso": "Necessário passaporte, ou RG (somente para menores de 10 anos). Bate-volta com espera combinada na aduana.",
        "etiqueta": [
          -25.605,
          -54.569
        ]
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -54.588,
              -25.593
            ],
            [
              -54.55,
              -25.593
            ],
            [
              -54.55,
              -25.618
            ],
            [
              -54.588,
              -25.618
            ],
            [
              -54.588,
              -25.593
            ]
          ]
        ]
      }
    }
  ]
};
