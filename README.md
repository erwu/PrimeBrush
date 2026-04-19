# PrimeBrush

Desktopowy asystent malowania figurek tabletop.
Dziala w 100% lokalnie — bez kluczy API, bez chmury, bez kosztow.

## Wymagania

- Node.js 18+ (nodejs.org)
- Ollama (ollama.com)
- Model LLaVA (~4GB VRAM, pobierany automatycznie)

## Instalacja — tylko raz

### 1. Zainstaluj Node.js
Pobierz ze strony https://nodejs.org (przycisk LTS), zainstaluj next→next→finish.

### 2. Zainstaluj Ollame
Pobierz ze strony https://ollama.com i zainstaluj.

### 3. Pobierz model LLaVA
Otworz terminal i wpisz:
```
ollama pull llava
```
Poczekaj az sie pobierze (~4GB). Zrob to tylko raz.

## Uruchomienie (dev)

```bash
npm install
npm run dev
```

## Budowanie instalatora .exe

```bash
npm install
npm run build
```

Wynik: `dist-electron/PrimeBrush Setup.exe`

## Jak uzywac

1. Upewnij sie ze Ollama dziala (zielona kropka w aplikacji)
2. Wgraj zdjecie surowej lub zagruntowanej figurki
3. AI przeanalizuje podklad i wygeneruje plan 4-6 krokow
4. Wykonaj krok, wgraj zdjecie → AI ocenia i daje feedback
5. Przejdz przez wszystkie kroki → podsumowanie sesji

## Dane

Sesje zapisywane lokalnie w:
- Windows: `%APPDATA%\PrimeBrush\sessions.json`
- Zdjecia: `%APPDATA%\PrimeBrush\images\`

Nic nie jest wysylane do internetu.

## Struktura projektu

```
PrimeBrush/
├── main.js          # Electron main (okno, IPC, pliki)
├── preload.js       # Most renderer-main
├── vite.config.js
├── index.html
└── src/
    ├── App.jsx      # UI
    ├── api.js       # Ollama REST API (analyzeBase, evaluateStep)
    ├── electron.js  # Hooki: useSessions, pickImage
    ├── main.jsx
    └── index.css
```

## Licencja

MIT
