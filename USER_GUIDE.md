# PrimeBrush — Przewodnik Użytkownika

## Czym jest ta aplikacja?

PrimeBrush to asystent malowania figurek tabletop działający w 100% lokalnie na Twoim komputerze. Nie wymaga internetu po pierwszej konfiguracji i nie wysyła żadnych danych na zewnątrz.

Aplikacja pomaga w trzech obszarach:
- **Sesja malowania** — wgraj zdjęcie surowej figurki, wybierz styl, a AI wygeneruje plan krok po kroku z konkretnymi farbami i technikami, oceniając każdy etap po jego wykonaniu
- **Ocena figurki** — wgraj zdjęcie pomalowanej figurki i otrzymaj szczegółową recenzję z radami
- **Porównanie przed/po** — oceń swój postęp między dwoma stanami tej samej figurki

---

## Pierwsza konfiguracja

### Krok 1: Zainstaluj Node.js

Pobierz ze strony **nodejs.org** (zielony przycisk LTS). Zainstaluj klikając Next → Next → Finish.

### Krok 2: Zainstaluj Ollama

Pobierz ze strony **ollama.com** i zainstaluj jak normalny program.

### Krok 3: Pobierz model AI

Otwórz terminal (cmd lub PowerShell) i wpisz:
```
ollama pull llava
```
Poczekaj na pobranie — plik ma około 4GB, więc może to chwilę potrwać. Tę operację wykonujesz tylko raz.

### Krok 4: Zbuduj aplikację

Rozpakuj plik `PrimeBrush.zip`. Wejdź do folderu `PrimeBrush`, otwórz tam terminal i wpisz:
```
npm install
npm run build
```
Po kilku minutach w folderze `dist-electron/` pojawi się plik instalatora. Kliknij go i zainstaluj aplikację.

---

## Interfejs aplikacji

Po uruchomieniu zobaczysz:

**Pasek górny** — nazwa aplikacji i wskaźnik statusu Ollama:
- Zielona kropka = Ollama działa, model gotowy
- Żółta kropka = Ollama działa, ale brak modelu (wpisz w terminalu `ollama pull llava`)
- Czerwona kropka = Ollama nie działa (uruchom program Ollama)

**Panel boczny (lewy)** — nawigacja po krokach aktywnej sesji oraz przyciski:
- **Oceń figurkę** — przechodzi do trybu oceny
- **Nowa sesja** — resetuje i zaczyna od nowa
- **Historia** — pokazuje zapisane poprzednie sesje

**Główny obszar (prawy)** — aktualny ekran zależny od etapu

---

## Sesja malowania krok po kroku

### 1. Wgraj zdjęcie figurki

Na ekranie startowym kliknij **"Wgraj zdjęcie figurki"** i wybierz zdjęcie surowego lub zagruntowanego modelu.

**Wskazówki do zdjęcia:**
- Dobre oświetlenie — najlepiej naturalne lub lampka z boku
- Ostrość — model musi być wyraźny
- Całość figurki w kadrze — AI potrzebuje widzieć wszystkie elementy
- Format JPG lub PNG

AI przeanalizuje podkład/grunowanie i przyzna ocenę 0-10 z komentarzem.

### 2. Wybierz styl malowania

Na ekranie wyboru stylu widoczne jest 12 opcji. Każda z małymi próbkami palety kolorów.

| Styl | Opis |
|------|------|
| **Grimdark** | Mroczny, brudny, dużo washy i efektów rdzy. Klasyczny Warhammer 40K |
| **Heroic Classic** | Czyste, nasycone kolory. Trójstopniowe przejście jak w oficjalnych malunkach GW |
| **NMM** | Non-Metallic Metal — metaliczny efekt bez metalicznych farb, ostre kontrasty |
| **OSL** | Object Source Lighting — efekt świecenia ze źródła (ogień, plazma, magia) |
| **Ognisty** | Ciepła paleta — czerwienie, pomarańcze, złoto |
| **Lodowy** | Zimna paleta — błękity, biele, srebrzyste połyski |
| **Bajkowy** | Jasne, czyste kolory. Estetyka gier fantasy, bez brudu |
| **Nieumarli** | Bladozielone trupie odcienie, kości, zgniłe fiolety |
| **Speed Paint** | Malowanie szybką metodą Contrast/Speedpaint w jednej warstwie |
| **Military** | Przytłumione realistyczne barwy. Efekty zużycia i walki |
| **Magiczny** | Głębokie fiolety, granatowe błękity, złote runy |
| **Własny** | Wpisz dowolny opis — AI dopasuje kolory do Twojej wizji |

Kliknij wybrany styl i naciśnij **"Generuj plan malowania"**.

### 3. Plan malowania

AI wygeneruje plan 4-6 kroków dopasowanych do wybranego stylu i Twojej figurki. Dla każdego kroku zobaczysz:
- **Nazwę etapu** (np. "Basecoat zbroja")
- **Opis techniki** — co konkretnie zrobić
- **Kolor** — konkretna farba z bazy (Citadel lub AK Interactive) z kodem hex
- **Pędzel** — jaki rodzaj i rozmiar

Możesz nadać sesji nazwę (opcjonalnie) i kliknąć **"Zacznij — krok 1"**.

### 4. Wykonaj krok i prześlij zdjęcie

Dla każdego kroku:
1. Przeczytaj instrukcję i wykonaj go na figurce
2. Zrób zdjęcie w podobnych warunkach jak zdjęcie bazowe
3. Kliknij strefę uploadu i wybierz zdjęcie

AI porówna Twoje zdjęcie z bazowym i da ocenę 0-10 z feedbackiem:
- **Co ok** — co zostało dobrze wykonane (zielone)
- **Co poprawić** — konkretna wskazówka z radą (żółte)

### 5. Przejdź do kolejnych kroków

Jeśli ocena jest satysfakcjonująca — kliknij **"Dalej — krok X"**. Jeśli chcesz poprawić — kliknij **"Wgraj ponownie"** i prześlij nowe zdjęcie.

### 6. Podsumowanie sesji

Po ostatnim kroku kliknij **"Zakończ sesję"** — zobaczysz podsumowanie z oceną każdego kroku. Sesja zostanie zapisana w historii.

---

## Ocena figurki (bez sesji)

Kliknij **"Oceń figurkę"** w panelu bocznym.

### Ocena jednego zdjęcia

1. Wybierz tryb **"Ocena jednego zdj."**
2. Wgraj zdjęcie pomalowanej figurki
3. Opcjonalnie wybierz styl oceny (np. "Grimdark" — AI oceni czy figurka wpisuje się w tę estetykę)
4. Kliknij **"Oceń figurkę"**

Otrzymasz:
- **Ocena ogólna** 0-10 z określeniem poziomu
- **Paski kategorii** — podkład, cieniowanie, highlighty, detale, czystość wykonania
- **Co jest dobre** — mocne strony (zielone)
- **Do poprawy** — lista problemów z konkretną radą i farbami (żółte)
- **Następne techniki do nauki** — co warto ćwiczyć dalej (niebieskie)

### Porównanie przed/po

1. Wybierz tryb **"Porównanie przed / po"**
2. Wgraj zdjęcie PRZED (wcześniejszy stan)
3. Wgraj zdjęcie PO (późniejszy stan)
4. Opcjonalnie wybierz styl oceny
5. Kliknij **"Porównaj i oceń postęp"**

Otrzymasz:
- **Oceny obu stanów** z delta postępu (+X punktów)
- **Co się poprawiło** (zielone)
- **Co jeszcze wymaga pracy** z konkretną radą (żółte)
- **Komentarz motywacyjny** (niebieski)

---

## Historia sesji

Kliknij **"Historia"** w panelu bocznym, aby zobaczyć zapisane sesje z datą, liczbą kroków, użytym stylem i średnią oceną.

---

## Rozwiązywanie problemów

### Ollama offline (czerwona kropka)

Upewnij się że Ollama jest uruchomiona. Zazwyczaj uruchamia się automatycznie po instalacji — jeśli nie, otwórz ją ręcznie z menu Start.

### Brak modelu llava (żółta kropka)

Otwórz terminal i wpisz:
```
ollama pull llava
```

### AI odpowiada po angielsku

Prompty są napisane po polsku, ale model może czasem odpowiadać inaczej. To jest zachowanie modelu llava — możesz spróbować ponownie klikając "Wgraj ponownie" lub "Generuj plan malowania" jeszcze raz.

### Analiza trwa bardzo długo (ponad 2 minuty)

Model działa na CPU zamiast GPU — to normalne, ale wolniejsze. Na CPU analiza jednego zdjęcia może trwać 1-3 minuty. Jeśli masz kartę NVIDIA, upewnij się że zainstalowałeś sterowniki CUDA.

### Błąd "Brak JSON w odpowiedzi"

Model nie zwrócił poprawnie sformatowanej odpowiedzi. Kliknij przycisk ponownie — zazwyczaj przy drugim podejściu działa.

### Aplikacja nie startuje po instalacji

Sprawdź czy Ollama jest zainstalowana. Przy pierwszym uruchomieniu może też pojawić się okno Windows Defender — kliknij "Więcej informacji" → "Uruchom mimo to".

---

## Baza farb

Aplikacja zawiera bazę **204 farb** z kolorami hex:

- **Citadel Colour** (130 farb) — Base, Layer, Shade, Dry, Technical
- **AK Interactive** (74 farby) — 3rd Gen Acrylics, Real Colors

Farby są podpowiadane przez AI przy generowaniu planu i w radach do poprawy. Zawsze możesz użyć dowolnej innej marki — traktuj kolory hex jako punkt odniesienia.

---

## Prywatność i bezpieczeństwo

- Aplikacja działa **w 100% lokalnie** — żadne zdjęcia ani dane nie są wysyłane do internetu
- Zdjęcia są kopiowane do folderu aplikacji w `AppData`
- Historia sesji zapisywana lokalnie jako plik JSON
- Model AI (llava) działa na Twoim komputerze przez Ollama

---

## O aplikacji

**PrimeBrush** — AI asystent malowania figurek tabletop

**Autor:** Radosław Wojciechowski

**Baza farb:**
Nazwy i kody kolorów farb Citadel Colour pochodzą z HandWiki (CC BY-SA 4.0), opartego na danych z witryny Games Workshop. Dane AK Interactive pochodzą z repozytorium Arcturus5404/miniature-paints (licencja MIT). Citadel Colour i Warhammer Colour są markami Games Workshop Limited. AK Interactive jest marką AK-Interactive S.L. PrimeBrush nie jest powiązany z żadną z tych firm — nazwy produktów użyto wyłącznie w celach identyfikacyjnych.
