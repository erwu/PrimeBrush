# PrimeBrush — Dokumentacja Techniczna

## Przegląd architektury

Aplikacja desktopowa zbudowana na stosie **Electron + Vite + React**. Działa w 100% lokalnie — bez dostępu do internetu po pierwszej konfiguracji. Komunikacja z AI odbywa się przez lokalny serwer Ollama.

```
┌─────────────────────────────────────────────────────┐
│                   Electron Shell                     │
│  ┌──────────────┐        ┌───────────────────────┐  │
│  │  Main Process│  IPC   │   Renderer Process    │  │
│  │  (main.js)   │◄──────►│   (React / Vite)      │  │
│  │              │        │   src/App.jsx          │  │
│  │  - okno      │        │   src/api.js           │  │
│  │  - pliki     │        │   src/electron.js      │  │
│  │  - dialog    │        │   src/data/*.js        │  │
│  └──────────────┘        └────────────┬──────────┘  │
│         │                             │              │
│    preload.js                  HTTP REST             │
│  (context bridge)                     │              │
└─────────────────────────────────────────────────────┘
                                        │
                              ┌─────────▼────────┐
                              │  Ollama Server   │
                              │  localhost:11434  │
                              │  Model: LLaVA    │
                              └──────────────────┘
```

## Struktura plików

```
PrimeBrush/
├── main.js              # Electron main process
├── preload.js           # Context bridge (IPC API)
├── index.html           # Entry point HTML
├── vite.config.js       # Vite konfiguracja
├── package.json         # Zależności i skrypty
├── README.md            # Instrukcja instalacji
├── TECHNICAL.md         # Ten plik
├── USER_GUIDE.md        # Dokumentacja użytkownika
└── src/
    ├── main.jsx         # React entry point
    ├── App.jsx          # Główny komponent UI (770 linii)
    ├── api.js           # Wywołania Ollama API
    ├── electron.js      # Hooki IPC + fallback webowy
    ├── index.css        # Style globalne + CSS variables
    └── data/
        ├── paints.js    # Baza farb (204 farby, Citadel + AK)
        └── styles.js    # Definicje stylów malowania (12 stylów)
```

## Opis plików

### main.js — Electron Main Process

Zarządza:
- tworzeniem okna `BrowserWindow` (1100×740, min 800×600)
- trybem dev (`localhost:5173`) vs produkcja (`dist/index.html`)
- IPC handlerami:
  - `config:get` / `config:set` — odczyt/zapis klucza API z `userData/PrimeBrush/config.json`
  - `sessions:load` / `sessions:save` — historia sesji w `userData/PrimeBrush/sessions.json`
  - `image:pick` — dialog wyboru pliku, kopiowanie do `userData/PrimeBrush/images/`, zwrot b64
  - `image:read` — odczyt zapisanego zdjęcia jako base64

Dane użytkownika zapisywane są w:
- Windows: `%APPDATA%\PrimeBrush\`
- macOS: `~/Library/Application Support/PrimeBrush/`
- Linux: `~/.config/PrimeBrush/`

### preload.js — Context Bridge

Eksponuje `window.electronAPI` z trzema modułami:
```javascript
window.electronAPI.config.get()
window.electronAPI.config.set(data)
window.electronAPI.sessions.load()
window.electronAPI.sessions.save(sessions)
window.electronAPI.image.pick()
window.electronAPI.image.read(localPath)
```

### src/api.js — Ollama REST API

Funkcje eksportowane:

| Funkcja | Opis | Obrazy | Zwraca |
|---------|------|--------|--------|
| `checkOllama()` | Sprawdza status Ollama i dostępność modelu llava | 0 | `{ok, hasLlava, models}` |
| `analyzeBase(b64)` | Analiza podkładu figurki | 1 | `{ocena_podkladu, ocena_komentarz, co_poprawic, typ_figurki}` |
| `generatePlan(b64, stylePrompt, customStyle)` | Generuje plan kroków z dobranymi farbami | 1 | `{plan: [{name, opis, kolor, pedzel}]}` |
| `evaluateStep(baseB64, stepB64, step)` | Ocena wykonanego kroku vs baza | 2 | `{score, komentarz, co_ok, co_poprawic, czy_kontynuowac}` |
| `reviewPainting(b64, stylePrompt, customStyle)` | Pełna ocena gotowej figurki | 1 | `{ocena_ogolna, poziom, streszczenie, mocne_strony, do_poprawy, nastepne_techniki, oceny_kategorii}` |
| `comparePainting(beforeB64, afterB64, stylePrompt, customStyle)` | Porównanie przed/po | 2 | `{ocena_przed, ocena_po, postep, streszczenie_postepu, co_sie_poprawilo, co_jeszcze_wymaga_pracy, komentarz_motywacyjny}` |

Wszystkie wywołania używają modelu `llava`, timeout 120s, temperatura 0.2.

Baza farb jest wstrzykiwana do promptów `analyzeBase` i `generatePlan` przez `getPaintContext('all', 60)`.

### src/electron.js — Hooki IPC

- `useSessions()` — hook React do ładowania/zapisu historii sesji przez IPC
- `pickImage()` — otwiera dialog Electron lub `<input type=file>` w przeglądarce
- `readImageB64(localPath)` — odczytuje zdjęcie z dysku przez IPC

### src/App.jsx — Główny komponent UI

#### Stan aplikacji

```
Sesja malowania:
  phase: 'welcome' | 'analyzing-base' | 'pick-style' | 'generating-plan' | 'base-result' | 'step' | 'done'
  baseImg: {b64, mediaType, localPath, destName}
  baseAnalysis: {ocena_podkladu, ocena_komentarz, co_poprawic, typ_figurki}
  selectedStyle: obiekt ze styles.js lub null
  customStyleText: string
  plan: [{name, opis, kolor, pedzel}]
  currentStep: number
  stepResults: [{score, komentarz, co_ok, co_poprawic, czy_kontynuowac, imgSrc}]

Tryb oceny:
  reviewMode: null | 'pick' | 'single' | 'compare'
  reviewStyle: obiekt ze styles.js lub null
  reviewCustomText: string
  reviewImgA, reviewImgB: {b64, mediaType, localPath}
  reviewResult: {_type: 'single'|'compare', ...}

Wspólne:
  ollamaStatus: {ok, hasLlava, models}
  loading: boolean
  error: string
  showHistory: boolean
  sessions, saveSessions: z useSessions()
  sessionName: string
```

#### Przepływ faz sesji malowania

```
welcome
  → [wgraj zdjęcie] → analyzing-base
  → [AI analyzeBase] → pick-style
  → [wybierz styl, potwierdź] → generating-plan
  → [AI generatePlan] → base-result
  → [zacznij krok] → step
  → [wgraj zdjęcie kroku] → [AI evaluateStep] → step (z wynikiem)
  → [dalej] → step (następny) → ...
  → [zakończ] → done
  → [nowa sesja] → welcome
```

#### Tryb oceny

```
sidebar "Oceń figurkę"
  → resetSession() + setReviewMode('pick')
  → ekran wyboru: 'single' lub 'compare'
  → [wgraj zdjęcie/a]
  → [opcjonalnie wybierz styl]
  → [AI reviewPainting lub comparePainting]
  → wynik z paskami kategorii / porównaniem
```

### src/data/paints.js — Baza farb

Zawiera 204 farby w dwóch kolekcjach:
- `PAINTS.citadel` — 130 farb Citadel Colour (Base/Layer/Shade/Dry/Technical) z hexami
- `PAINTS.ak` — 74 farby AK Interactive (3rd Gen Acrylics + Real Colors) z hexami

Źródła: HandWiki CC BY-SA (Citadel), Miniature Painter Pro / Arcturus5404 MIT (AK).

Eksportuje:
- `PAINTS` — pełna baza
- `getPaintContext(brand, maxPerBrand)` — skrócony tekst dla LLM
- `searchPaints(query)` — wyszukiwanie po nazwie/range

### src/data/styles.js — Style malowania

12 predefiniowanych stylów + "Własny":

| ID | Nazwa | Opis |
|----|-------|------|
| grimdark | Grimdark | Mroczny, brudny, washes |
| heroic | Heroic Classic | Czyste kolory GW |
| nmm | NMM | Non-Metallic Metal |
| osl | OSL | Object Source Lighting |
| fire | Ognisty | Ciepła paleta |
| ice | Lodowy | Zimna paleta |
| fantasy | Bajkowy | Jasne, czyste kolory |
| undead | Nieumarli | Trupie odcienie |
| speed | Speed Paint | Contrast/speedpaint |
| military | Military | Realistyczne wojskowe |
| arcane | Magiczny | Fiolety i złoto |
| custom | Własny | Tekst dowolny |

Każdy styl zawiera: `id`, `name`, `icon`, `desc`, `prompt` (dla LLM), `palette` (tablica hex).

## Dodawanie nowego stylu

1. Otwórz `src/data/styles.js`
2. Dodaj obiekt do tablicy `PAINTING_STYLES` przed `custom`:
```javascript
{
  id: 'plague',
  name: 'Plague / Nurgle',
  icon: 'bone',           // jeden z: skull sword gem light fire snowflake star bone bolt shield wand edit
  desc: 'Zielone, zgniłe kolory. Efekty korozji i patyny.',
  prompt: 'STYL MALOWANIA: Plague/Nurgle. Używaj Death Guard Green, Militarum Green, Plaguebearer Flesh...',
  palette: ['#848A66', '#5C6730', '#6CB79E', '#463D2B', '#3B7A5F', '#9B8F22'],
}
```

## Dodawanie nowej marki farb

1. Otwórz `src/data/paints.js`
2. Dodaj tablicę do obiektu `PAINTS`:
```javascript
export const PAINTS = {
  citadel: [...],
  ak: [...],
  vallejo: [
    { name: "Black (950)", range: "Model Color", hex: "#1A1A1A" },
    // ...
  ]
}
```
3. Zaktualizuj `getPaintContext` aby uwzględniał nową markę:
```javascript
if (brand === 'all' || brand === 'vallejo') {
  lines.push('=== VALLEJO ===')
  PAINTS.vallejo.slice(0, maxPerBrand).forEach(...)
}
```

## Wymagania systemowe

- Node.js 18+
- Ollama 0.1.x+
- Model: llava (quantized, ~4GB VRAM lub CPU)
- RAM: 8GB minimum, 16GB zalecane
- GPU: NVIDIA 6GB+ VRAM (opcjonalne, znacznie przyspiesza)
- Dysk: ~5GB (model) + ~50MB (aplikacja)

## Skrypty

```bash
npm run dev      # Vite dev server + Electron w trybie deweloperskim
npm run build    # Buduje dist/ (Vite) + instalator Electron Builder
npm run vite     # Tylko Vite dev server (bez Electron)
npm run electron # Tylko Electron (wymaga działającego dev server)
```

## Budowanie instalatora

```bash
npm run build
```

Wyniki w `dist-electron/`:
- Windows: `PrimeBrush Setup.exe` (NSIS)
- macOS: `PrimeBrush.dmg`
- Linux: `PrimeBrush.AppImage`

Konfiguracja buildu w `package.json` → sekcja `build`. Ikony aplikacji należy umieścić w `assets/icon.ico` (Windows), `assets/icon.icns` (macOS), `assets/icon.png` (Linux).

## Autor i licencja

**Autor:** Radosław Wojciechowski

**Licencja:** MIT

**Źródła danych:**

Baza farb (`src/data/paints.js`) pochodzi z następujących źródeł:

| Marka | Źródło | Licencja |
|-------|--------|---------|
| Citadel Colour | HandWiki "List of Citadel paints" — handwiki.org/wiki/List_of_Citadel_paints | CC BY-SA 4.0 |
| AK Interactive | Repozytorium Arcturus5404/miniature-paints — github.com/Arcturus5404/miniature-paints | MIT |

Nazwy farb i marki (Citadel Colour, Warhammer Colour — Games Workshop Limited; AK Interactive — AK-Interactive S.L.) są własnością ich odpowiednich właścicieli i zostały użyte wyłącznie w celach informacyjnych (identyfikacja produktów). PrimeBrush nie jest powiązany z żadną z powyższych firm.
