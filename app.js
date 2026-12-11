const categories = {
  kamper: 'Kamper i nocleg',
  motocykl: 'Motocykl na noc',
  trening: 'Trening',
  ubezpieczenie: 'Ubezpieczenie',
  dostepnosc: 'Dostępność i godziny',
  kontakt: 'Kontakt',
};

const navigation = document.querySelector('.tabs');
const panel = document.querySelector('#track');

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (className) element.className = className;
  return element;
}

async function loadYaml(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`${path}: ${response.status}`);
  }
  return jsyaml.load(await response.text());
}

function formatRate(parking) {
  if (parking?.cena == null) return 'Brak danych';
  if (parking.cena === 0) return 'Bezpłatnie';
  return `${parking.cena} € / ${parking.jednostka}`;
}

function renderInformation(info) {
  const paragraph = createElement('p', null, info.brak ? 'muted' : null);

  if (info.link) {
    if (info.etykieta) {
      paragraph.append(createElement('strong', info.etykieta), createElement('br'));
    }
    const link = createElement('a', info.tekst);
    if (/^(https:\/\/|tel:)/.test(info.link)) {
      link.href = info.link;
      if (info.link.startsWith('https:')) {
        link.target = '_blank';
        link.rel = 'noopener';
      }
    }
    paragraph.append(link);
  } else if (info.wyroznienie) {
    paragraph.append(createElement('strong', info.tekst));
  } else {
    paragraph.textContent = info.tekst;
  }

  return paragraph;
}

function renderCard(key, title, data) {
  const card = createElement('article', null, 'card');
  card.append(createElement('h3', title));

  if (key === 'kamper' && data?.cena != null) {
    const paragraph = createElement('p');
    paragraph.append(createElement('strong', formatRate(data)));
    card.append(paragraph);
  }

  for (const info of data?.informacje ?? []) {
    card.append(renderInformation(info));
  }

  if (card.children.length === 1) {
    card.append(createElement('p', 'Brak informacji.', 'muted'));
  }
  return card;
}

function renderNotes(track) {
  const notes = createElement('div', null, 'notes');
  const list = createElement('ul');
  notes.append(createElement('h3', 'Do ustalenia'));

  for (const note of track.do_ustalenia ?? []) {
    list.append(createElement('li', note));
  }
  if (list.children.length) {
    notes.append(list);
  } else {
    notes.append(createElement('p', 'Brak dodatkowych informacji do ustalenia.'));
  }
  return notes;
}

function renderLocation(track) {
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

function renderTrack(track) {
  panel.replaceChildren();
  panel.setAttribute('aria-labelledby', `tab-${track.id}`);

  const header = createElement('div', null, 'track-head');
  const statusClass = track.ostrzezenie ? 'status warning' : 'status';
  header.append(
    createElement('h2', track.nazwa),
    createElement('span', track.status, statusClass),
  );

  const grid = createElement('div', null, 'grid');
  for (const [key, title] of Object.entries(categories)) {
    grid.append(renderCard(key, title, track[key]));
  }

  panel.append(header, grid, renderLocation(track), renderNotes(track));
}

function renderComparison(tracks) {
  const tableBody = document.querySelector('.cost-table tbody');
  for (const track of tracks) {
    const row = createElement('tr');
    const parking = track.kamper;
    const totals = [2, 3].map((days) =>
      parking?.cena == null ? '—' : `${days * parking.cena} €`,
    );
    for (const value of [track.nazwa, formatRate(parking), ...totals]) {
      row.append(createElement('td', value));
    }
    tableBody.append(row);
  }
}

function createTab(track) {
  const button = createElement('button', track.nazwa, 'tab');
  button.id = `tab-${track.id}`;
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', 'track');
  navigation.append(button);
  return button;
}

function initializeTabs(tracks) {
  const tabs = tracks.map(createTab);

  function activate(index, updateUrl = false, focus = false) {
    tabs.forEach((button, tabIndex) => {
      const selected = index === tabIndex;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    renderTrack(tracks[index]);
    if (focus) tabs[index].focus();

    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('tor', tracks[index].id);
      if (url.href !== location.href) {
        history.pushState(null, '', url);
      }
    }
  }

  function restoreFromUrl() {
    const id = new URLSearchParams(location.search).get('tor')?.trim().toLowerCase();
    const index = tracks.findIndex((track) => track.id === id);
    activate(Math.max(0, index));
  }

  tabs.forEach((button, index) => {
    button.onclick = () => activate(index, true);
    button.onkeydown = (event) => {
      let nextIndex;
      switch (event.key) {
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'ArrowLeft':
          nextIndex = (index + tabs.length - 1) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      activate(nextIndex, true, true);
    };
  });

  renderComparison(tracks);
  restoreFromUrl();
  window.addEventListener('popstate', restoreFromUrl);
}

async function init() {
  const ids = await loadYaml('tracks.yaml');
  const tracks = await Promise.all(
    ids.map(async (id) => ({ ...await loadYaml(`${id}.yaml`), id })),
  );
  if (!tracks.length) throw new Error('Brak torów');
  initializeTabs(tracks);
}

init().catch((error) => {
  panel.textContent = 'Nie udało się wczytać danych. Uruchom stronę przez serwer HTTP i sprawdź pliki YAML.';
  console.error(error);
});
