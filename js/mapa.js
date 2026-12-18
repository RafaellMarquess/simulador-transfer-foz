// Camada de mapa (Leaflet). Não conhece regras de preço: recebe textos prontos.
import { CONFIG } from "../data/config.js";
import { ZONAS_GEOJSON } from "../data/zonas.js";
import { icone } from "./icones.js";

const L = window.L;

export function criarMapa({ zonas, aoClicarZona, aoArrastar }) {
  const map = L.map("map", { zoomControl: true, attributionControl: false }).setView([-25.545, -54.545], 12);
  L.control.attribution({ prefix: false, position: "bottomleft" })
    .addAttribution("© OpenStreetMap").addTo(map);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18 }).addTo(map);
  map.on("dragstart", () => aoArrastar?.());

  const poligonos = {};
  const pinos = {};

  zonas.forEach((zona, i) => {
    const feature = ZONAS_GEOJSON.features[i];
    const camada = L.geoJSON(feature, {
      style: { color: zona.cor, weight: 1.5, fillColor: zona.cor, fillOpacity: 0.2 },
    }).addTo(map);
    camada.on("click", () => aoClicarZona(zona));
    poligonos[zona.id] = camada;

    const marcador = L.marker(zona.etiqueta, {
      icon: L.divIcon({
        className: "",
        html: `<div class="price-pin" data-zona="${zona.id}" style="border-color:${zona.cor}"></div>`,
        iconSize: [0, 0],
      }),
    }).addTo(map);
    marcador.on("click", () => aoClicarZona(zona));
    pinos[zona.id] = marcador;
  });

  // Ponto de embarque fixo
  L.marker(CONFIG.origem.coords, {
    zIndexOffset: 1000,
    icon: L.divIcon({
      className: "",
      html: `<div class="you-here-wrapper"><div class="you-here-label">Ponto de embarque</div><div class="you-here-dot"></div></div>`,
      iconSize: [0, 0],
    }),
  }).addTo(map).bindPopup(`<strong>Ponto de Embarque</strong><br>${CONFIG.origem.nome} • ${CONFIG.origem.complemento}`);

  let marcadorDestino = null;
  let linhaRota = null;
  let rotaVisivel = true;

  const api = {
    map,

    // textos: { [zonaId]: "R$ 40" }
    atualizarEtiquetas(textos) {
      document.querySelectorAll(".price-pin").forEach((el) => {
        el.textContent = textos[el.dataset.zona] ?? "";
      });
    },

    destacarZona(id) {
      Object.entries(poligonos).forEach(([zid, camada]) => {
        const ativo = zid === id;
        camada.setStyle({ weight: ativo ? 3.5 : 1.5, fillOpacity: ativo ? 0.42 : 0.2 });
        if (ativo) camada.bringToFront();
      });
      document.querySelectorAll(".price-pin").forEach((el) =>
        el.classList.toggle("selected", el.dataset.zona === id));
    },

    focarZona(id, padding) {
      const camada = poligonos[id];
      if (camada) map.flyToBounds(camada.getBounds(), { ...padding, maxZoom: 14, duration: 0.6 });
    },

    mostrarDestino(lat, lng, foraDaArea) {
      if (marcadorDestino) map.removeLayer(marcadorDestino);
      marcadorDestino = L.marker([lat, lng], {
        icon: L.divIcon({
          className: "",
          html: `<div class="hotel-pin${foraDaArea ? " fora" : ""}">${icone("pin")}</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        }),
      }).addTo(map);
    },

    limparDestino() {
      if (marcadorDestino) map.removeLayer(marcadorDestino);
      if (linhaRota) map.removeLayer(linhaRota);
      marcadorDestino = null;
      linhaRota = null;
    },

    removerRota() {
      if (linhaRota) map.removeLayer(linhaRota);
      linhaRota = null;
    },

    desenharRota(geometria) {
      api.removerRota();
      if (!geometria) return;
      linhaRota = L.polyline(geometria, { color: "#1a73e8", weight: 5, opacity: 0.85, lineJoin: "round" });
      if (rotaVisivel) linhaRota.addTo(map);
    },

    alternarRota() {
      rotaVisivel = !rotaVisivel;
      if (linhaRota) rotaVisivel ? linhaRota.addTo(map) : map.removeLayer(linhaRota);
      return rotaVisivel;
    },

    enquadrar(lat, lng, padding) {
      const bounds = L.latLngBounds([CONFIG.origem.coords, [lat, lng]]);
      map.flyToBounds(bounds, { ...padding, maxZoom: 15, duration: 0.75 });
    },
  };
  return api;
}
