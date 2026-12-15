async function loadYaml(path) {
  const url = new URL(path, document.baseURI);
  url.searchParams.set('v', String(Date.now()));
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`${path}: ${response.status}`);
  }
  return window.jsyaml.load(await response.text());
}

export async function loadTracks() {
  const ids = await loadYaml('tracks.yaml');
  const tracks = await Promise.all(
    ids.map(async (id) => ({ ...await loadYaml(`${id}.yaml`), id })),
  );
  if (!tracks.length) throw new Error('Brak torów');
  return tracks;
}
