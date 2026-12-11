# Moto Tracks Spain

Wgraj zawartość katalogu do repozytorium i włącz GitHub Pages (Settings → Pages → Deploy from a branch → main / root).

Dane edytuj w plikach YAML w głównym katalogu. Kolejność torów i lista plików: tracks.yaml. Dodając tor, dopisz jego identyfikator do tej listy i skopiuj plik istniejącego toru. `null` lub pusta lista oznacza brak informacji. `brak: true` oznacza tekst pomocniczy, `wyroznienie: true` pogrubienie. Cena kampera jest wspólna dla kafelka i tabeli. Pozostałe ceny są opisami tekstowymi, więc ewentualne sumy w opisach należy aktualizować ręcznie.

Lokalnie: `python3 -m http.server 8000`, następnie http://localhost:8000. Parser YAML jest pobierany z CDN jsDelivr (wymaga dostępu do internetu). Nie ma procesu buildowania.

### Lokalizacja

W pliku YAML toru ustaw `lokalizacja.adres` oraz `lokalizacja.google_maps` (nazwa i miejscowość do wyszukania w Google Maps). Mapa i link generują się automatycznie.
