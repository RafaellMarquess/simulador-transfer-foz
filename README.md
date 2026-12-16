# Simulador de Transfer • Foz do Iguaçu

Mapa interativo com preços fixos por região para transfers e passeios em Foz do Iguaçu e região da Tríplice Fronteira.

## Funcionalidades
- **Mapa por Zonas:** Visualização das regiões da cidade com valores fixos definidos.
- **Busca Inteligente:** Pesquisa de hotéis, ruas e pontos turísticos com cálculo automático de distância (km), tempo estimado e rota a partir da Ponte da Amizade (Travessa Augusto dos Anjos).
- **Mobile-First:** Interface limpa e responsiva pensada para acesso rápido pelo celular.

## Tecnologias
- HTML5, CSS3 e JavaScript puro
- [Leaflet.js](https://leafletjs.com/) + OpenStreetMap
- Photon API / Nominatim (busca de endereços) e OSRM (cálculo de rota)

## Como editar preços e regiões
As coordenadas, cores e valores de cada zona ficam centralizados no arquivo `js/zonas.js`.
