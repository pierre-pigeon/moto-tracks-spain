import { loadTracks } from './data.js';
import { initializeTabs } from './tabs.js';

async function init() {
  const tracks = await loadTracks();
  initializeTabs(tracks);
}

function handleError(error) {
  const panel = document.querySelector('#track');
  panel.textContent = 'Nie udało się wczytać danych. Uruchom stronę przez serwer HTTP i sprawdź pliki YAML.';
  console.error(error);
}

init().catch(handleError);
