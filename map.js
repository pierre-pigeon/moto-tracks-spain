import { createElement } from './dom.js';

export function renderLocation(track) {
  const section = createElement('section', null, 'card location');
  section.append(createElement('h3', 'Lokalizacja'));

  const location = track.lokalizacja;
  if (!location?.google_maps) {
    section.append(createElement('p', 'Brak informacji.', 'muted'));
    return section;
  }

  section.append(createElement('p', location.adres));
  const query = encodeURIComponent(location.google_maps);
  const map = createElement('iframe', null, 'location-map');
  map.src = `https://maps.google.com/maps?q=${query}&z=15&output=embed`;
  map.title = `Mapa toru ${track.nazwa}`;
  map.loading = 'lazy';
  map.referrerPolicy = 'no-referrer-when-downgrade';
  map.allowFullscreen = true;

  const link = createElement('a', 'Otwórz w Google Maps ↗', 'map-link');
  link.href = `https://www.google.com/maps/search/?api=1&query=${query}`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  section.append(map, link);
  return section;
}

export function initializeOverview(tracks, selectTrack) {
  const details = document.querySelector('#overview');
  const container = document.querySelector('#overview-map');
  let map;
  // Fallback for older YAML files already deployed on GitHub Pages.
  const fallbackPositions = {
    albaida: [38.84, -0.52],
    yepes: [37.89, -0.94],
    fortuna: [38.18, -1.13],
    mir: [38.64, -0.87],
  };
  const markers = new Map();
  let selectedIndex = 0;

  function highlight(index) {
    selectedIndex = index;
    markers.forEach((marker, markerIndex) => {
      marker.setStyle({ fillColor: markerIndex === index ? '#A855F7' : '#7047EB' });
    });
  }

  details.addEventListener('toggle', () => {
    if (!details.open) return;
    if (map) {
      map.invalidateSize();
      return;
    }
    if (!window.L) {
      container.textContent = 'Nie udało się załadować mapy.';
      return;
    }

    map = window.L.map(container, { scrollWheelZoom: false });
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const bounds = [];
    tracks.forEach((track, index) => {
      const fallback = fallbackPositions[track.id];
      const lat = Number(track.lokalizacja?.szerokosc_orientacyjna ?? fallback?.[0]);
      const lng = Number(track.lokalizacja?.dlugosc_orientacyjna ?? fallback?.[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      const position = [lat, lng];
      const marker = window.L.circleMarker(position, {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillOpacity: 1,
      }).addTo(map);
      marker.bindTooltip(createElement('span', track.nazwa), {
        permanent: true,
        direction: 'right',
      });
      marker.on('click', () => selectTrack(index));
      markers.set(index, marker);
      bounds.push(position);
    });

    if (bounds.length) {
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 9 });
    } else {
      map.setView([40, -4], 5);
    }
    highlight(selectedIndex);
  });

  return highlight;
}
