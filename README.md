# Simulador de Transfer • Foz do Iguaçu

Mapa interativo com preços fixos por região, orçamento com adicionais e **reserva direta com o motorista pelo WhatsApp**.

## Funcionalidades
- **Mapa por zonas** com preço fixo (zonas sem sobreposição, em GeoJSON).
- **Busca** de hotel, rua ou ponto turístico (Photon/Nominatim), botão **"usar minha localização"**, rota e tempo via OSRM.
- **Fora da área de preço fixo**: o card mostra "Consultar" e o link para a central no WhatsApp (nada de preço da zona vizinha).
- **Orçamento**: só ida / ida e volta, veículo (carro, van, van grande), nº de passageiros, data e hora, tarifa noturna e de madrugada, espera e paradas extras.
- **Aba Motoristas**: escolha o motorista (filtra pela capacidade do veículo) e envie a reserva com todos os detalhes pelo WhatsApp dele.
- **Aba Preços**: tabela de todas as regiões, com descrição, tempo e aviso de documentos para a Argentina.
- **Link compartilhável** (`?dest=...&lat=...&lng=...&v=van&p=5...`) e **último destino salvo** no aparelho.
- **PWA**: instalável e abre sem internet (mapa já visitado, preços e motoristas).

## Rodando localmente
O projeto usa módulos ES, então abra por um servidor (não por duplo clique no arquivo):

```bash
npm start        # http://localhost:8080
npm test         # testes de geometria, preço, link e mensagem
```

## Publicar (GitHub Pages)
Envie a pasta inteira para o repositório e ative Pages (branch `main`, raiz). O `.nojekyll` já está incluso.
**Ao publicar mudanças**, altere `VERSAO` em `sw.js` (ex.: `v2`) para os celulares receberem a atualização.

## Onde editar cada coisa

| O que | Arquivo |
|---|---|
| Número da central, veículos e multiplicadores, tarifa noturna/madrugada, espera, parada extra, ponto de embarque | `data/config.js` |
| Preços e textos de cada zona, formato das zonas | `data/zonas.js` |
| Motoristas (nome, WhatsApp, veículo, idiomas, foto) | `data/motoristas.js` |
| Locais populares (sugestões instantâneas na busca) | `data/locais.js` |

**Importante:** todos os valores atuais (preços de veículos/adicionais, motoristas, WhatsApp) são **exemplos**. Troque pelos reais antes de publicar.

### Preços
`precoIda` e `precoIdaVolta` em `data/zonas.js` valem para o **carro**. Os demais veículos usam `multiplicador` (arredondado para múltiplos de `arredondarPara`).
Fórmula: `preço da zona × multiplicador do veículo` + faixa horária (% do valor) + espera (R$/hora) + paradas (R$ cada).

### Zonas
`data/zonas.js` é um GeoJSON `FeatureCollection` (coordenadas `[lng, lat]`). Para mexer nas formas, cole em <https://geojson.io>, edite e copie de volta.
Regras: zonas **não podem se sobrepor** (`npm test` verifica) e um endereço fora de todas as zonas vira "fora da área".

Para usar **limites reais de bairros** do OpenStreetMap: no seu computador, rode `node tools/baixar-bairros-osm.mjs`. Ele gera `tools/bairros-foz.geojson`; abra no geojson.io, una os bairros de cada zona e substitua os polígonos em `data/zonas.js`.

### Motoristas
Cada motorista tem `veiculo` (id de `data/config.js`) e `whatsapp` (55 + DDD + número). Fotos: coloque o arquivo em uma pasta (ex.: `fotos/`), aponte `foto: "fotos/nome.jpg"` e acrescente o arquivo em `APP_SHELL` no `sw.js` se quiser que funcione offline.

## Estrutura
```
index.html  manifest.webmanifest  sw.js
css/style.css
data/    config.js  zonas.js  motoristas.js  locais.js
js/      app.js (liga tudo)  ui.js (telas)  mapa.js (Leaflet)  geo.js  orcamento.js  estado.js  busca.js  rota.js  icones.js
vendor/leaflet/   (Leaflet 1.9.4 local, sem depender de CDN)
tests/   tools/
```

## Tecnologias
HTML, CSS e JavaScript puro (módulos ES) • [Leaflet](https://leafletjs.com/) + OpenStreetMap • Photon / Nominatim (busca) • OSRM (rota)

> O servidor público do OSRM é de demonstração. Se o volume de uso crescer, hospede o seu ou troque por outro serviço de rotas (`js/rota.js`).
