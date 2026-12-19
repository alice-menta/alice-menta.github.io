# Contenuti, immagini e Pages CMS

## Contratto editoriale

Cinque file YAML UTF-8, cinque voci fisse nella barra di Pages CMS. Ogni blocco di [copy.md](copy.md) è già il valore iniziale dell’intero documento. Usare le chiavi in inglese così come sono. Nessun front matter, rich text, HTML libero, elenco di pagine generico o testo di riserva nei componenti. L’editor vede etichette italiane. La pubblicazione è statica, senza richieste al CMS dal browser.

```text
.pages.yml
src/
  content/
    site.yml
    home.yml
    about.yml
    services.yml
    contact.yml
  assets/
    media/
      logo.jpg
      portrait.jpg
      reception.jpg
      lecture.jpg
      speaker.jpg
      arch.jpg
      consultation.jpg
      workshop.jpg
      entrance.jpg
      office.jpg
      conversation.jpg
  lib/
    content.ts
    media.ts
    routes.ts
```

`content.ts` legge i cinque file a build time come testo con import Vite `?raw`, li analizza con `yaml` e valida con schemi stretti. Importare esclusivamente dal lato server di Astro. Derivare i tipi dagli schemi. Niente SDK, API GitHub, token o script dell’editor nel sito. Conservare file, componenti, commenti e identificativi tecnici in inglese. Gli slug italiani fanno parte degli URL pubblici.

## Dizionario

Ogni radice e ogni gruppo con sottochiavi è un oggetto. Qui `S` è `string` su una riga, `T` è `text` semplice, `I` è `image` singola, serializzata come stringa. Le parentesi quadre indicano array ordinati. Trimmare gli spazi esterni e rifiutare i campi obbligatori vuoti. Testo multilinea in un unico paragrafo con normali spazi HTML. Le voci di una lista hanno ciascuna il proprio elemento semantico.

| Tipo riusato | Campi e tipi |
| --- | --- |
| `photo` | `src I`, `alt S` descrittivo, senza prefisso “foto di” |
| `metadata` | `title S`, `description T` completi, già comprensivi del marchio quando serve |
| `pair` | `title S`, `text T` |
| `closing` | `title S`, `action S` |
| `hero` | `title S`, `intro T`, `action S`, `image photo` |
| `service` | `title S`, `question S`, `intro T`, `focus S`, `items [S]` da 1 a 8, `image photo` |

| Documento | Struttura completa |
| --- | --- |
| `site` | `name S`, `brand S`, `role S`, `logo photo`, `legalLine S` facoltativa |
| `site.nav` | `home S`, `about S`, `services S`, `contact S`, `privacy S` |
| `site.ui` | `skip S`, `primary S`, `secondary S`, `open S`, `close S`, `back S`, `returnHome S` |
| `site.channels` | `email S`, `phone S`, `emailLabel S`, `phoneLabel S`, `chatLabel S` |
| Tutte le pagine | `seo metadata` |
| `home` | `hero hero`, `method {title S, intro T, steps [pair] 3, image photo, action S}`, `directory {title S, intro T}`, `voices {title S, entries [{quote T, attribution S}] 0–3}`, `closing closing` |
| `about` | `hero` con i campi di `hero` più `text T`, `vision {title S, lines [pair] 3}`, `values {title S, items [pair] 1–7, image photo}`, `training {title S, items [pair] 1–10}`, `closing closing` |
| `services` | `hero` con i campi di `hero` più `indexLabel S`, `consulting service`, `classroom service`, `onsite service`, `medical service`, `faq {title S, items [pair] 1–8}`, `closing closing` |
| `contact` | `hero {title S, intro T, reply T, image photo}`, `privacy {title S, items [pair] 1–10, providerLabel S, providerUrl S}` |

Tutti i campi sono obbligatori salvo `legalLine` ed `entries`. Normalizzare assente, null o stringa vuota per la prima e assente, null o array vuoto per la seconda. In entrambi i casi omettere il relativo blocco, inclusi titolo, divisori e spazio. Una testimonianza incompleta blocca la build. Inserire solo citazioni approvate e attribuzioni autorizzate. Nessuna recensione di esempio. Senza campi aggiuntivi imprevisti, il salvataggio strutturato del CMS mantiene tutti i dati.

## Dati derivati e collegamenti

- `routes.ts` associa `home`, `about`, `services`, `contact` a `/`, `/chi-sono/`, `/servizi/`, `/contatti/`. `privacy` punta a `/contatti/#privacy`. Gli URL e i ruoli semantici sono struttura. Il loro testo visibile viene sempre dai cinque documenti, inclusi nomi accessibili, testo dei controlli, logo, menu e metadati.
- Ordine stabile `consulting → classroom → onsite → medical`. I relativi frammenti sono `#consulenza`, `#aula`, `#affiancamento`, `#studi-medici`. Una sola mappa alimenta indice, Home, dettagli e JSON-LD. Non generare gli ID dai titoli. Destinazioni delle altre azioni definite nella [specifica](design-spec.md).
- `phone` è una stringa internazionale italiana con spazi. Togliere gli spazi per `tel:+393473096150` e anche il più per `https://wa.me/393473096150`. L’email validata alimenta `mailto:alicementa81@gmail.com`. I tre valori qui mostrati sono risultati attesi, mai costanti di rendering. Vietare parametri, ritorni a capo e protocolli nei recapiti. Consentire solo HTTPS per `providerUrl`. Non aggiungere testo automatico ai messaggi.
- Per la condivisione si usa `home.hero.image` e il suo alt ovunque. L’icona del sito deriva da `site.logo.src`. `site.name` e `site.role` alimentano l’identità della persona. `site.brand` è il nome del sito. La grafica funzionale è decorativa, le frecce non aggiungono caratteri al testo. Anche la navigazione accessibile usa campi CMS. Nessuna frase costruita concatenando frammenti tradotti.
- Come riferimento per la redazione tenere H1 entro 65 caratteri, pulsanti entro 30, titolo SEO intorno a 60, descrizione intorno a 155, alt entro 150. Se si supera la misura la pagina cresce. Controllare gli a capo nelle tre viste del piano.

## Percorso delle immagini

1. Gli originali restano in `_source/images/`. Importare solo le copie selezionate con i nomi inglesi e i tre ritagli iniziali della [tavola fotografica](design-spec.md#fotografie) (inclusa `reception.jpg`). Nessuna dipendenza di build da `_source`. Non caricare originali, sorgenti di lavoro o cartelle di appoggio in `public`.
2. L’unica libreria salva il file in `src/assets/media` e scrive nel contenuto il percorso logico `/media/...`. Per esempio, un upload salvato in `src/assets/media/team/session.jpg` dà `/media/team/session.jpg`. Il prefisso è la chiave di lookup del CMS, non una richiesta HTTP da inserire nel markup. L’anteprima CMS usa la propria libreria.
3. In `media.ts` indicizzare con `import.meta.glob` letterale e ricorsivo su `/src/assets/media/**/*` limitato alle estensioni JPEG, JPG, PNG e WebP, anche miste di maiuscole e minuscole tramite classi di caratteri nel glob. Le chiavi Vite hanno slash POSIX iniziale. Per ogni `src` verificare il prefisso esatto `/media/`, rifiutare segmenti vuoti, `.`, `..`, backslash, query, hash, escape e URL remoti. Anteporre `/src/assets` alla stringa invariata e cercare la chiave esatta conservando il case anche su Windows. Attendere il modulo e passare il suo `default`, di tipo `ImageMetadata`, a `Picture`, `Image` o `getImage` di `astro:assets`. Memorizzare il risultato per percorso durante la build.
4. Dimensioni, formati, focalizzazione e `sizes` dipendono dallo slot della specifica. Le correzioni di barre e bordi si fanno solo una volta sulle copie iniziali, mai tramite regola automatica per i successivi upload. Foto nuove già pulite, soggetto nella zona prevista, idealmente larghe il doppio dello spazio CSS. La copertina sociale richiede una zona utile di almeno 1200 × 630. Accettare file fino a 6 MiB. Rifiutare un asset assente, corrotto o troppo piccolo per la copertina con documento, campo, dimensioni richieste e percorso nell’errore. Mai sostituirlo con una foto fissa.
5. Le risorse consegnate dal sito hanno URL prodotti da Astro. Controllare nel risultato HTML che non esistano `src` o `srcset` con i percorsi logici, `/src/` o nomi temporanei del CMS. Solo i file ottimizzati utilizzati entrano nelle pagine. Caricare il nuovo file, selezionarlo, aggiornare l’alt, salvare e attendere la build prima di rimuovere una vecchia immagine. Niente eliminazioni di file ancora referenziati.
6. Il test di andata e ritorno modifica un campo annidato, riordina una lista, sostituisce una foto con un nuovo upload e riapre il file nel CMS. Verificare anteprima, differenze nel repository, output statico, assenza di chiavi perse e ripristino. Provare anche un nome mancante in una copia di test. La build deve fermarsi prima del deploy.

La configurazione segue la [panoramica](https://pagescms.org/docs/), [file singoli](https://pagescms.org/docs/configuration/content/), [formati](https://pagescms.org/docs/configuration/content/formats/), [media](https://pagescms.org/docs/configuration/media/), [componenti](https://pagescms.org/docs/configuration/components/), [tipi e liste](https://pagescms.org/docs/configuration/fields/), [oggetti](https://pagescms.org/docs/configuration/fields/object/), [immagini](https://pagescms.org/docs/configuration/fields/image/). Per il resolver seguire la [ricetta ufficiale di Astro](https://docs.astro.build/en/recipes/dynamically-importing-images/) e l’[API degli asset](https://docs.astro.build/en/reference/modules/astro-assets/).

## Configurazione integrale

Copiare il seguente blocco in `.pages.yml` alla radice. Il formato YAML dei cinque documenti è inferito dall’estensione. Le etichette nel blocco guidano la redazione e non sono stringhe pubbliche.

```yaml
media:
  input: src/assets/media
  output: /media
  extensions: [jpg, jpeg, png, webp]
  rename: safe
  maxsize: 6MB

components:
  metadata:
    type: object
    label: Titolo e descrizione per i motori di ricerca
    fields:
      - {name: title, label: Titolo SEO, type: string, required: true}
      - {name: description, label: Descrizione SEO, type: text, required: true}
  photo:
    type: object
    label: Immagine
    fields:
      - {name: src, label: File, type: image, required: true}
      - {name: alt, label: Testo alternativo, type: string, required: true}
  pair:
    type: object
    fields:
      - {name: title, label: Titolo o domanda, type: string, required: true}
      - {name: text, label: Testo o risposta, type: text, required: true}
  closing:
    type: object
    label: Invito finale
    fields:
      - {name: title, label: Domanda, type: string, required: true}
      - {name: action, label: Testo del pulsante, type: string, required: true}
  service:
    type: object
    fields:
      - {name: title, label: Nome del servizio, type: string, required: true}
      - {name: question, label: Domanda mostrata anche in home, type: string, required: true}
      - {name: intro, label: Presentazione, type: text, required: true}
      - {name: focus, label: Titolo elenco, type: string, required: true}
      - {name: items, label: Punti, type: string, required: true, list: {min: 1, max: 8}}
      - {name: image, component: photo, required: true}

content:
  - name: site
    label: Identità e navigazione
    type: file
    path: src/content/site.yml
    fields:
      - {name: name, label: Nome e cognome, type: string, required: true}
      - {name: brand, label: Nome del sito, type: string, required: true}
      - {name: role, label: Ruolo, type: string, required: true}
      - {name: logo, label: Marchio, component: photo, required: true}
      - name: nav
        label: Voci di navigazione
        type: object
        required: true
        fields:
          - {name: home, label: Pagina iniziale, type: string, required: true}
          - {name: about, label: Profilo, type: string, required: true}
          - {name: services, label: Servizi, type: string, required: true}
          - {name: contact, label: Contatti, type: string, required: true}
          - {name: privacy, label: Privacy, type: string, required: true}
      - name: ui
        label: Controlli e accessibilità
        type: object
        required: true
        fields:
          - {name: skip, label: Salto al contenuto, type: string, required: true}
          - {name: primary, label: Nome del menu principale, type: string, required: true}
          - {name: secondary, label: Nome del menu in fondo, type: string, required: true}
          - {name: open, label: Apertura menu, type: string, required: true}
          - {name: close, label: Chiusura menu, type: string, required: true}
          - {name: back, label: Ritorno in alto, type: string, required: true}
          - {name: returnHome, label: Collegamento del logo, type: string, required: true}
      - name: channels
        label: Recapiti
        type: object
        required: true
        fields:
          - name: email
            label: Indirizzo email
            type: string
            required: true
            pattern: '^[^ @]+@[^ @]+[.][^ @]+$'
          - name: phone
            label: Numero con prefisso italiano
            type: string
            required: true
            pattern: '^[+]39[ ]?[0-9][0-9 ]+[0-9]$'
          - {name: emailLabel, label: Etichetta email, type: string, required: true}
          - {name: phoneLabel, label: Etichetta telefono, type: string, required: true}
          - {name: chatLabel, label: Azione WhatsApp, type: string, required: true}
      - {name: legalLine, label: Dati professionali a piè di pagina, type: string}

  - name: home
    label: Home
    type: file
    path: src/content/home.yml
    fields:
      - {name: seo, component: metadata, required: true}
      - name: hero
        label: Apertura
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Presentazione, type: text, required: true}
          - {name: action, label: Link ai servizi, type: string, required: true}
          - {name: image, label: Ritratto e copertina social, component: photo, required: true}
      - name: method
        label: Metodo
        type: object
        required: true
        fields:
          - {name: title, label: Domanda, type: string, required: true}
          - {name: intro, label: Situazione, type: text, required: true}
          - {name: steps, label: Passaggi, component: pair, required: true, list: {min: 3, max: 3}}
          - {name: image, component: photo, required: true}
          - {name: action, label: Link al profilo, type: string, required: true}
      - name: directory
        label: Introduzione ai servizi
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Destinatari, type: text, required: true}
      - name: voices
        label: Testimonianze autorizzate
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - name: entries
            label: Testimonianze
            type: object
            list: {max: 3}
            fields:
              - {name: quote, label: Testo autorizzato, type: text, required: true}
              - {name: attribution, label: Firma autorizzata, type: string, required: true}
      - {name: closing, component: closing, required: true}

  - name: about
    label: Chi sono
    type: file
    path: src/content/about.yml
    fields:
      - {name: seo, component: metadata, required: true}
      - name: hero
        label: Apertura
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Introduzione, type: text, required: true}
          - {name: text, label: Presentazione, type: text, required: true}
          - {name: action, label: Link alla formazione, type: string, required: true}
          - {name: image, component: photo, required: true}
      - name: vision
        label: Visione
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: lines, label: Principi, component: pair, required: true, list: {min: 3, max: 3}}
      - name: values
        label: Valori
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: items, label: Valori, component: pair, required: true, list: {min: 1, max: 7}}
          - {name: image, component: photo, required: true}
      - name: training
        label: Percorso formativo
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: items, label: Tappe, component: pair, required: true, list: {min: 1, max: 10}}
      - {name: closing, component: closing, required: true}

  - name: services
    label: Servizi
    type: file
    path: src/content/services.yml
    fields:
      - {name: seo, component: metadata, required: true}
      - name: hero
        label: Apertura
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Introduzione, type: text, required: true}
          - {name: action, label: Link ai contatti, type: string, required: true}
          - {name: indexLabel, label: Nome accessibile dell’indice, type: string, required: true}
          - {name: image, component: photo, required: true}
      - {name: consulting, label: Consulenza, component: service, required: true}
      - {name: classroom, label: Aula, component: service, required: true}
      - {name: onsite, label: Affiancamento, component: service, required: true}
      - {name: medical, label: Studi medici, component: service, required: true}
      - name: faq
        label: Domande frequenti
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: items, label: Domande e risposte, component: pair, required: true, list: {min: 1, max: 8}}
      - {name: closing, component: closing, required: true}

  - name: contact
    label: Contatti e privacy
    type: file
    path: src/content/contact.yml
    fields:
      - {name: seo, component: metadata, required: true}
      - name: hero
        label: Apertura
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Invito, type: text, required: true}
          - {name: reply, label: Risposta via email, type: text, required: true}
          - {name: image, component: photo, required: true}
      - name: privacy
        label: Nota sulla privacy
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: items, label: Paragrafi, component: pair, required: true, list: {min: 1, max: 10}}
          - {name: providerLabel, label: Testo del link a GitHub, type: string, required: true}
          - {name: providerUrl, label: URL informativa GitHub, type: string, required: true, pattern: '^https://.+'}
```
