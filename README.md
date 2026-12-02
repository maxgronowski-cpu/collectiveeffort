# collectiv*effort

Statyczna strona HTML/CSS/JavaScript. Nie wymaga instalowania paczek ani procesu budowania.

## Lokalnie

W katalogu repozytorium:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Otwórz `http://127.0.0.1:8000/projects.html`. Serwer HTTP jest potrzebny, ponieważ strona pobiera JSON z treścią. Samo otwarcie produkcyjnego pliku przez `file://` nie wystarczy.

## PROJECTS

- `projects.html`, `projects.css`, `projects.js`: widok listy i rozwijanie wpisów.
- `projects-data.js`: walidacja danych, sortowanie i obsługa linków do mediów.
- `content/projects.json`: treść projektów, początkowo pusta.
- `media/projects/`: zdjęcia przesyłane przez panel.
- `.pages.yml`: konfiguracja formularza w Pages CMS.

Lista pokazuje wyłącznie wpisy z włączonym polem „Pokaż na stronie”, od najnowszej daty. Data jest datą projektu, a nie harmonogramem publikacji. Tytuł rozwija opis i media w kolejności ustawionej przez redaktora. Zwijanie usuwa odtwarzacz i zatrzymuje film. Obsługiwane są zdjęcia oraz linki do YouTube i Vimeo, w tym standardowe niepubliczne linki Vimeo z hashem. Filmy muszą pozwalać na osadzanie na domenie strony.

## Uruchomienie panelu redakcyjnego

Konfiguracja jest przygotowana lokalnie. Panel nie jest jeszcze połączony z repozytorium, a zmiany nie zostały opublikowane.

1. Wgraj zmiany z tego katalogu do repozytorium `maxgronowski-cpu/collectiveeffort`, na gałąź używaną do publikacji strony. Zachowaj istniejący `CNAME`.
2. Otwórz https://app.pagescms.org i zaloguj się przez GitHub.
3. Przy pierwszym połączeniu zainstaluj aplikację GitHub Pages CMS, przyznając jej dostęp tylko do wybranego repozytorium.
4. Otwórz `collectiveeffort`, wybierz gałąź publikacji i pozycję **Projects**. Panel odczyta `.pages.yml`.
5. Dodaj projekt: tytuł, datę, opis, zdjęcia oraz opcjonalne filmy. Każde zdjęcie ma opis dostępności i opcjonalny podpis. Bloki mediów można przestawiać.
6. Włącz **Pokaż na stronie** i wybierz **Save**. Pages CMS zapisze commit na wybranej gałęzi. Jeżeli obecny hosting publikuje tę gałąź automatycznie, wpis pojawi się po zakończeniu wdrożenia. Sprawdź ustawienia GitHub **Settings → Pages**, jeśli strona się nie aktualizuje.

Przed pierwszą publikacją wykonaj próbę zapisu wpisu ze zdjęciem w panelu. Integracja z zalogowanym kontem i rzeczywistym wdrożeniem wymaga tej jednorazowej konfiguracji.

Wyłączone wpisy są ukryte z listy, ale pozostają w JSON i historii publicznego repozytorium. To przełącznik widoczności, nie prywatny magazyn materiałów.

Zalecane zdjęcia: WebP/JPEG, około 1600–2400 px szerokości, skompresowane przed uploadem. Filmy wgrywaj do Vimeo lub YouTube, a w panelu wklej ich link. Strona nie przetwarza ani nie kompresuje obrazów automatycznie.

Dokumentacja panelu: https://pagescms.org/docs/quick-start/ oraz https://pagescms.org/docs/how-it-works/.

## Weryfikacja

Node.js 22 lub nowszy:

```sh
node --test tests/projects-data.test.mjs
node --check projects.js
node --check projects-data.js
```

Przy testach przeglądarkowych sprawdź rozwijanie i zwijanie, klawiaturę, ekran mobilny, kolejność zdjęć, osadzanie filmu i stan pustej listy. Przykładowe dane podglądu nie są publikowane w `content/projects.json`.
