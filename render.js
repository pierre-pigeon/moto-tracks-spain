
import { createElement } from './dom.js';
import { renderLocation } from './map.js';

const categories = {
  kamper: 'Kamper i nocleg',
  motocykl: 'Motocykl na noc',
  trening: 'Trening',
  ubezpieczenie: 'Ubezpieczenie',
  dostepnosc: 'Dostępność i godziny',
  kontakt: 'Kontakt',
};

function formatRate(parking) {
  if (parking?.cena == null) return 'Brak danych';
  if (parking.cena === 0) return 'Bezpłatnie';

  return `${parking.cena} € / ${parking.jednostka}`;
}

function renderInformation(info) {
  const paragraph = createElement(
    'p',
    null,
    info.brak ? 'muted' : null
  );

  if (info.link) {
    if (info.etykieta) {
      paragraph.append(
        createElement('strong', info.etykieta),
        createElement('br')
      );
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

    paragraph.append(
      createElement('strong', formatRate(data))
    );

    card.append(paragraph);
  }

  for (const info of data?.informacje ?? []) {
    card.append(renderInformation(info));
  }

  if (card.children.length === 1) {
    card.append(
      createElement('p', 'Brak informacji.', 'muted')
    );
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
    notes.append(
      createElement(
        'p',
        'Brak dodatkowych informacji do ustalenia.'
      )
    );
  }

  return notes;
}

export function renderTrack(panel, track) {
  panel.replaceChildren();
  panel.setAttribute('aria-labelledby', `tab-${track.id}`);

  const header = createElement('div', null, 'track-head');

  header.append(createElement('h2', track.nazwa));

  const grid = createElement('div', null, 'grid');

  for (const [key, title] of Object.entries(categories)) {
    grid.append(renderCard(key, title, track[key]));
  }

  panel.append(
    header,
    grid,
    renderNotes(track),
    renderLocation(track)
  );
}
