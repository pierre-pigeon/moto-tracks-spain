import { createElement } from './dom.js';
import { renderTrack } from './render.js';
import { initializeOverview } from './map.js';

function createTab(navigation, track) {
  const button = createElement('button', track.nazwa, 'tab');
  button.id = `tab-${track.id}`;
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', 'track');
  navigation.append(button);
  return button;
}

export function initializeTabs(tracks) {
  const navigation = document.querySelector('.tabs');
  const panel = document.querySelector('#track');
  const tabs = tracks.map((track) => createTab(navigation, track));
  const highlightMarker = initializeOverview(tracks, (index) => activate(index, true));

  function activate(index, updateUrl = false, focus = false) {
    tabs.forEach((button, tabIndex) => {
      const selected = index === tabIndex;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    renderTrack(panel, tracks[index]);
    highlightMarker(index);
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

  restoreFromUrl();
  window.addEventListener('popstate', restoreFromUrl);
}
