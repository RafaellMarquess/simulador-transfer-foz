const dadosApp = CONFIG_INICIAL;
const PONTO_ORIGEM = [-25.5103, -54.5960]; // Travessa Augusto dos Anjos

let zonaSelecionada = dadosApp.zonas[0];
let marcadorBusca = null;
let linhaRota = null;
let mostrarRotaNoMapa = true;

const camadasPoligonos = {};
const marcadoresPreco = {};

const inputSearch = document.getElementById("input-search");
const btnClearSearch = document.getElementById("btn-clear-search");
const searchResults = document.getElementById("search-results");
const gmapsCard = document.getElementById("gmaps-card");

const map = L.map("map", {
  zoomControl: true,
  attributionControl: false
}).setView([-25.545, -54.545], 12);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18
}).addTo(map);

map.on("dragstart", () => {
  searchResults.classList.add("hidden");
});

function normalizarTexto(txt) {
  return txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function pontoDentroDoPoligono(lat, lng, coords) {
  let dentro = false;
  for (let i = 0, j = coords.length - 1; i < coords.length; j = i++) {
    const xi = coords[i][0], yi = coords[i][1];
    const xj = coords[j][0], yj = coords[j][1];
    const intersecta = ((yi > lng) !== (yj > lng)) &&
      (lat < (xj - xi) * (lng - yi) / (yj - yi + 1e-12) + xi);
    if (intersecta) dentro = !dentro;
  }
  return dentro;
}

function encontrarZonaPorCoordenada(lat, lng) {
  for (const zona of dadosApp.zonas) {
    if (pontoDentroDoPoligono(lat, lng, zona.coords)) {
      return zona;
    }
  }
  let maisProxima = dadosApp.zonas[0];
  let menorDist = Infinity;
  dadosApp.zonas.forEach((z) => {
    const dist = Math.hypot(lat - z.centroEtiqueta[0], lng - z.centroEtiqueta[1]);
    if (dist < menorDist) {
      menorDist = dist;
      maisProxima = z;
    }
  });
  return maisProxima;
}

// Calcula distância aproximada em linha reta * fator urbano caso a API de rota demore
function calcularDistanciaFallbackKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  const kmLinhaReta = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return kmLinhaReta * 1.32;
}

// Busca rota real de carro via OSRM (gratuito, sem API key)
async function calcularRotaReal(destLat, destLng) {
  const elDist = document.getElementById("gmaps-distance");
  const elDur = document.getElementById("gmaps-duration");

  elDist.innerText = "...";
  elDur.innerText = "...";

  if (linhaRota) {
    map.removeLayer(linhaRota);
    linhaRota = null;
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${PONTO_ORIGEM[1]},${PONTO_ORIGEM[0]};${destLng},${destLat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.routes && data.routes.length > 0) {
      const rota = data.routes[0];
      const km = (rota.distance / 1000).toFixed(1).replace(".", ",");
      const min = Math.max(3, Math.round(rota.duration / 60));

      elDist.innerText = `${km} km`;
      elDur.innerText = `~${min} min`;

      // Converte [lng, lat] do GeoJSON para [lat, lng] do Leaflet
      const pontosRota = rota.geometry.coordinates.map((c) => [c[1], c[0]]);
      linhaRota = L.polyline(pontosRota, {
        color: "#1a73e8",
        weight: 5,
        opacity: 0.85,
        lineJoin: "round"
      });

      if (mostrarRotaNoMapa) {
        linhaRota.addTo(map);
      }

      // Enquadra origem + destino na tela igual no Google Maps
      const bounds = L.latLngBounds([PONTO_ORIGEM, [destLat, destLng]]);
      map.flyToBounds(bounds, {
        paddingTopLeft: [40, 145],
        paddingBottomRight: [40, 210],
        maxZoom: 15,
        duration: 0.75
      });
      return;
    }
  } catch (e) {
    // Fallback se falhar
  }

  const kmEst = calcularDistanciaFallbackKm(PONTO_ORIGEM[0], PONTO_ORIGEM[1], destLat, destLng);
  elDist.innerText = `${kmEst.toFixed(1).replace(".", ",")} km`;
  elDur.innerText = `~${Math.max(4, Math.round(kmEst * 2.1))} min`;
  map.flyTo([destLat, destLng], 14, { duration: 0.7 });
}

// Botão opcional para mostrar/ocultar a linha azul da rota
document.getElementById("btn-toggle-route").onclick = function () {
  mostrarRotaNoMapa = !mostrarRotaNoMapa;
  this.classList.toggle("active", mostrarRotaNoMapa);
  document.getElementById("route-btn-text").innerText = mostrarRotaNoMapa
    ? "Ocultar rota no mapa"
    : "Mostrar rota no mapa";

  if (linhaRota) {
    if (mostrarRotaNoMapa) {
      linhaRota.addTo(map);
    } else {
      map.removeLayer(linhaRota);
    }
  }
};

// Fechar card estilo Google Maps
document.getElementById("btn-close-gmaps").onclick = limparSelecaoBusca;

function limparSelecaoBusca() {
  inputSearch.value = "";
  btnClearSearch.classList.add("hidden");
  searchResults.classList.add("hidden");
  gmapsCard.classList.add("hidden");

  if (marcadorBusca) {
    map.removeLayer(marcadorBusca);
    marcadorBusca = null;
  }
  if (linhaRota) {
    map.removeLayer(linhaRota);
    linhaRota = null;
  }
}

btnClearSearch.onclick = limparSelecaoBusca;

// Sugestões populares ao clicar na barra vazia
inputSearch.addEventListener("focus", () => {
  if (inputSearch.value.trim().length < 2 && typeof LOCAIS_POPULARES !== "undefined") {
    searchResults.classList.remove("hidden");
    renderizarResultadosBusca(LOCAIS_POPULARES.slice(0, 5), false);
  }
});

// Motor de Busca Duplo
let timerBusca = null;
inputSearch.addEventListener("input", () => {
  const termo = inputSearch.value.trim();
  btnClearSearch.classList.toggle("hidden", termo.length === 0);

  clearTimeout(timerBusca);
  if (termo.length < 2) {
    if (typeof LOCAIS_POPULARES !== "undefined") {
      searchResults.classList.remove("hidden");
      renderizarResultadosBusca(LOCAIS_POPULARES.slice(0, 5), false);
    } else {
      searchResults.classList.add("hidden");
    }
    return;
  }

  const termoLimpo = normalizarTexto(termo);
  const palavras = termoLimpo.split(/\s+/).filter(Boolean);

  const locaisLocais = (typeof LOCAIS_POPULARES !== "undefined" ? LOCAIS_POPULARES : []).filter((l) => {
    const alvo = normalizarTexto(`${l.nome} ${l.bairro}`);
    return palavras.every((p) => alvo.includes(p));
  });

  searchResults.classList.remove("hidden");
  renderizarResultadosBusca(locaisLocais, true);

  timerBusca = setTimeout(async () => {
    const combinados = [...locaisLocais];

    const adicionarSemDuplicar = (item) => {
      if (!combinados.some((c) => normalizarTexto(c.nome) === normalizarTexto(item.nome) && Math.abs(c.lat - item.lat) < 0.002)) {
        combinados.push(item);
      }
    };

    try {
      const queryPhoton = termoLimpo.includes("foz") || termoLimpo.includes("iguazu") ? termo : `${termo} Foz do Iguaçu`;
      const urlPhoton = `https://photon.komoot.io/api/?q=${encodeURIComponent(queryPhoton)}&lat=-25.545&lon=-54.555&limit=10`;
      const resPhoton = await fetch(urlPhoton);

      if (resPhoton.ok) {
        const dataPhoton = await resPhoton.json();
        (dataPhoton.features || [])
          .filter((f) => {
            const [lng, lat] = f.geometry.coordinates;
            return lat >= -25.67 && lat <= -25.38 && lng >= -54.70 && lng <= -54.40;
          })
          .forEach((f) => {
            const p = f.properties;
            const nome = p.name || p.street || "Local encontrado";
            const complemento = [p.street && p.street !== nome ? p.street : "", p.district || p.suburb, p.city || "Foz do Iguaçu"]
              .filter(Boolean)
              .join(" • ");
            adicionarSemDuplicar({
              nome,
              bairro: complemento,
              lat: f.geometry.coordinates[1],
              lng: f.geometry.coordinates[0]
            });
          });
      }

      if (combinados.length < 3) {
        const urlNom = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(termo)}&viewbox=-54.68,-25.40,-54.42,-25.66&bounded=1&limit=5&addressdetails=1`;
        const resNom = await fetch(urlNom);
        if (resNom.ok) {
          const dataNom = await resNom.json();
          dataNom.forEach((lugar) => {
            adicionarSemDuplicar({
              nome: lugar.display_name.split(",")[0],
              bairro: lugar.address?.suburb || lugar.address?.road || "Foz do Iguaçu",
              lat: parseFloat(lugar.lat),
              lng: parseFloat(lugar.lon)
            });
          });
        }
      }
    } catch (e) {}

    renderizarResultadosBusca(combinados.slice(0, 6), false);
  }, 250);
});

function renderizarResultadosBusca(lista, carregandoMais) {
  if (!lista.length && carregandoMais) {
    searchResults.innerHTML = `<div class="search-status"><i class="fa-solid fa-spinner fa-spin"></i> Buscando endereço...</div>`;
    return;
  }
  if (!lista.length) {
    searchResults.innerHTML = `<div class="search-status">Nenhum local encontrado. Tente outro nome de rua ou hotel.</div>`;
    return;
  }

  searchResults.innerHTML = "";
  lista.forEach((lugar) => {
    const item = document.createElement("div");
    item.className = "search-item";
    item.innerHTML = `
      <i class="fa-solid fa-location-dot"></i>
      <div>
        <span class="search-item-title">${lugar.nome}</span>
        <span class="search-item-sub">${lugar.bairro}</span>
      </div>
    `;
    item.onclick = () => selecionarLocalBuscado(lugar.nome, lugar.bairro, lugar.lat, lugar.lng);
    searchResults.appendChild(item);
  });
}

function selecionarLocalBuscado(nome, bairro, lat, lng) {
  searchResults.classList.add("hidden");
  inputSearch.value = nome;

  const zonaEncontrada = encontrarZonaPorCoordenada(lat, lng);
  selecionarZona(zonaEncontrada.id);

  // Coloca pino vermelho estilo Google Maps no destino
  if (marcadorBusca) map.removeLayer(marcadorBusca);
  const pinoHotel = L.divIcon({
    className: "",
    html: `<div class="hotel-pin"><i class="fa-solid fa-location-dot"></i></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34]
  });
  marcadorBusca = L.marker([lat, lng], { icon: pinoHotel }).addTo(map);

  // Preenche e exibe o card estilo Google Maps Mobile
  document.getElementById("gmaps-dest-name").innerText = nome;
  document.getElementById("gmaps-dest-sub").innerText = bairro || zonaEncontrada.nome;
  document.getElementById("gmaps-price").innerText = `R$ ${zonaEncontrada.precoIda}`;
  gmapsCard.classList.remove("hidden");

  // Calcula distância real em km e traça a rota
  calcularRotaReal(lat, lng);
}

function inicializarInterface() {
  dadosApp.zonas.forEach((zona) => {
    const poligono = L.polygon(zona.coords, {
      color: zona.cor,
      weight: 2,
      fillColor: zona.cor,
      fillOpacity: 0.24
    }).addTo(map);

    poligono.on("click", () => selecionarZona(zona.id));
    camadasPoligonos[zona.id] = poligono;

    const iconePreco = L.divIcon({
      className: "",
      html: `<div class="price-pin" id="pin-${zona.id}" style="border-color:${zona.cor}">R$ ${zona.precoIda}</div>`,
      iconSize: [0, 0]
    });

    const marcador = L.marker(zona.centroEtiqueta, { icon: iconePreco }).addTo(map);
    marcador.on("click", () => selecionarZona(zona.id));
    marcadoresPreco[zona.id] = marcador;
  });

  selecionarZona(zonaSelecionada.id);
}

function selecionarZona(id) {
  zonaSelecionada = dadosApp.zonas.find((z) => z.id === id) || dadosApp.zonas[0];

  Object.entries(camadasPoligonos).forEach(([zId, poly]) => {
    const ativo = zId === zonaSelecionada.id;
    poly.setStyle({
      weight: ativo ? 3.5 : 1.5,
      fillOpacity: ativo ? 0.42 : 0.2
    });
    if (ativo) poly.bringToFront();
  });

  document.querySelectorAll(".price-pin").forEach((el) => el.classList.remove("selected"));
  const pinAtivo = document.getElementById(`pin-${zonaSelecionada.id}`);
  if (pinAtivo) pinAtivo.classList.add("selected");
}

// Marcador fixo "Você está aqui" na Travessa Augusto dos Anjos
const iconeVoceEstaAqui = L.divIcon({
  className: "",
  html: `
    <div class="you-here-wrapper">
      <div class="you-here-label">📍 Você está aqui</div>
      <div class="you-here-dot"></div>
    </div>
  `,
  iconSize: [0, 0]
});

L.marker(PONTO_ORIGEM, { icon: iconeVoceEstaAqui, zIndexOffset: 1000 })
  .addTo(map)
  .bindPopup("<strong>Ponto de Embarque</strong><br>Travessa Augusto dos Anjos • Ponte da Amizade");

inicializarInterface();