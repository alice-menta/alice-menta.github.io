# Alice Menta · Modello dei contenuti v2

## Una sola fonte per ogni decisione

Sei documenti YAML UTF-8 senza front matter, ciascuno con un modulo Pages CMS. I sei blocchi di [copy.md](copy.md), nello stesso ordine della configurazione, sono i dati iniziali completi. Importare i file esplicitamente con `?raw` solo nel codice Astro di build, leggere con `yaml`, validare con Zod strict anche gli oggetti interni, derivare i tipi e mantenere la cache per build. Niente SDK nel browser. In caso di errore fermarsi indicando file, percorso del campo e vincolo, senza stampare recapiti, righe sorgente o interi oggetti.

Migrare nella stessa modifica dati, schema e chiamanti. `site.yml` conserva identità, marchio e comandi. `guide.yml` raccoglie orientamento, formati, profilo e formazione personale. Le tre pagine di destinazione hanno documenti distinti. `contact.yml` diventa un blocco comune e riceve i due valori da `site.channels`. Confrontare i dati editoriali correnti prima di migrare, preservare eventuali aggiornamenti approvati, ritirare `home.yml`, `about.yml` e `services.yml` e i relativi import. Nessun caricamento automatico di vecchi file. Niente testimonianze o relative intestazioni nella v2.

## Dizionario

`S` indica una stringa su una riga, `T` testo semplice anche multilinea reso come un paragrafo, `I` un singolo percorso immagine. `?` identifica i soli campi facoltativi. Ogni altro campo è obbligatorio. Togliere spazi periferici, rifiutare stringhe obbligatorie vuote, a capo nei campi S, chiavi inattese, tipi sbagliati e liste fuori dai limiti. I testi vengono sottoposti a escape come testo. Non interpretare HTML, Markdown, URL nei paragrafi o istruzioni CSS. Le chiavi sono ID stabili in inglese. Modificare titoli, ruoli e ordine di liste non cambia URL né frammenti.

| Tipo | Campi |
| --- | --- |
| `metadata` | `title S`, `description T` |
| `photo` | `src I` e `alt S` descrittivo, inclusi logo e copertina |
| `pair` | `title S`, `text T` |
| `opening` | `title S`, `intro T`, `aim T`, `image photo` |
| `example` | `title S`, `intro T`, `first pair`, `next pair`, `check T`, `image photo` |
| `work` | `title S`, `items pair[1..6]` |

| File o gruppo | Campi |
| --- | --- |
| `site` | `name S`, `brand S`, `role S`, `logo photo`, `nav`, `action S`, `ui`, `legalLine S?` |
| `site.nav` | `contexts S`, `method S`, `profile S`, `privacy S` |
| `site.ui` | `skip S`, `primary S`, `secondary S`, `open S`, `close S`, `back S`, `returnHome S`, `profileLink S`, `methodLink S`, `exampleLabel S`, `checkLabel S` |
| `guide` | `seo metadata`, `hero`, `method`, `timing pair`, `profile`, `education`, `prompt T` |
| `guide.hero` | `title S`, `intro T`, `question S`, `image photo` |
| `guide.method` | `title S`, `intro T`, `consulting pair`, `classroom pair`, `onsite pair`, `medical pair` |
| `guide.profile` | `title S`, `intro T`, `text T`, `principle S`, `trainingLink S`, `image photo` |
| `guide.education` | `title S`, `items pair[1..10]` |
| `center`, `clinic`, `training`, ciascuno | `label S`, `seo metadata`, `hero opening`, `example example`, `work work`, `duration T?`, `trust T`, `prompt T` |
| `contact` | `title S`, `caution T`, `channels`, `copy`, `fallback T`, `error T`, `privacy` |
| `contact.channels` | `email S`, `phone S`, `emailLabel S`, `phoneLabel S`, `chatLabel S?`, `reply T?` |
| `contact.copy` | `email S`, `phone S`, `emailSuccess S`, `phoneSuccess S`, `failure T` |
| `contact.privacy` | `title S`, `items pair[1..10]`, `providerLabel S`, `providerUrl S`, `contactLink S` |

## Dati derivati

- `getSiteContent()`, `getGuideContent()`, `getAudienceContent(key)` e `getContactContent()` restano lato build. `getPageSeo(page)` seleziona il documento corretto. `getAudiences()` restituisce chiave, href e `label` nell’ordine `center`, `clinic`, `training`. `getFormats()` restituisce le quattro coppie di `guide.method` con i frammenti fissi. Le mappe di [design-spec.md](design-spec.md) sono l’unica autorità sugli URL. Il CMS cambia le etichette, mai le relazioni.
- `guide.hero.question` denomina la scelta delle attività, `site.nav.contexts` vi rimanda. `site.nav.profile` e `site.ui.profileLink` portano ad Alice, `site.nav.method` e `site.ui.methodLink` al confronto, `site.action` ai recapiti locali. `guide.profile.trainingLink` porta a `/#formazione`. Usare `site.name` e `site.role` per firma e persona, `site.brand` per Open Graph. Nessun suffisso SEO automatico. `site.ui.exampleLabel` e `site.ui.checkLabel` guidano la lettura delle tre scene. Il titolo del blocco finale è `contact.title`, la richiesta iniziale è `page.prompt`.
- Normalizzare assente, null, vuoto e soli spazi nei campi facoltativi in `undefined`. Omettere il relativo testo, contenitore, spazio e qualsiasi elemento accessibile associato. Senza `duration` usare `guide.timing.text`, altrimenti sostituire solo la risposta, mantenendo `guide.timing.title`. La pagina iniziale mostra sempre la coppia comune. `reply` vale solo per la posta. Senza `chatLabel` niente collegamento, prefisso codificato o invito WhatsApp. Senza `legalLine` nessuna riga professionale residua. Un errore in un campo obbligatorio blocca la pubblicazione.
- Le due stringhe sensibili sono soltanto `contact.channels.email` e `contact.channels.phone`. Salvare la seconda tra virgolette con prefisso italiano, più e spazi di lettura. Rifiutare controlli prima del trim, URI, parametri, frammenti e ritorni a capo. Per l’email accettare parte locale ASCII alfanumerica con `.`, `_`, `+` e `-`, senza punti iniziali, finali o doppi, una sola chiocciola e dominio con almeno due etichette valide. Per il telefono richiedere `+39` seguito da 6–13 cifre nazionali intervallate solo da spazi semplici, conservando eventuali zeri. Convalidare `providerUrl` tramite URL assoluto HTTPS con host, senza credenziali. Il controllo nel CMS facilita l’inserimento, la validazione di build è vincolante.
- Rifiutare recapiti e URI di contatto nelle altre stringhe, inclusi alt, titoli SEO, percorso media, nota legale, URL del fornitore e stati di errore. Verificare anche la resa finale di ogni file. Passare al renderer pubblico solo i campi consentiti e i valori codificati secondo la [specifica dei recapiti](design-spec.md#recapiti). Nessuna serializzazione indiscriminata di `channels`, neppure in test pubblici o dati strutturati.
- Tutto il testo del sito, inclusi nomi accessibili, testo dei comandi, fallback, stati di copia, metadati e link di riserva, viene dai sei moduli. Frecce e simboli sono decorativi. Non costruire frasi per concatenazione. Suggerimenti editoriali indicativi di 65 caratteri per H1, 25 per azione, 60 per titolo SEO, 155 per descrizione. Verificare anche valori più lunghi.

## Foto e sostituzioni

Mantenere la libreria unica e il resolver esistente. `/media/team/session.jpg` è la chiave logica di `src/assets/media/team/session.jpg`. Il glob letterale ricorsivo di `src/lib/media.ts` indicizza JPG, JPEG, PNG e WebP anche a estensione mista. Mantenere corrispondenza esatta del case, rifiuto di URL esterni, traversal, segmenti vuoti, backslash, escape, query e hash, cache per percorso e controllo del descrittore senza attivare il getter tracciato `meta.src`. `Photo` riceve oggetto, slot e `context` con file e campo esatti. Usare `ImageMetadata` e `astro:assets`, mai il percorso logico come URL di rete. Conservare la pulizia delle immagini inutilizzate a fine build.

| Documento | Campo → slot |
| --- | --- |
| `site` | `logo → logo`, anche favicon |
| `guide` | `hero.image → conversation`, `profile.image → portrait`, quest’ultima anche immagine Person e copertina |
| `center` | `hero.image → arch`, `example.image → reception` |
| `clinic` | `hero.image → office`, `example.image → consultation` |
| `training` | `hero.image → lecture`, `example.image → workshop` |

Le copie esistenti sono già pulite. Per i fuochi e le dimensioni seguire la [tavola fotografica](design-spec.md#fotografie). Lasciare `speaker.jpg` e `entrance.jpg` nella libreria, fuori dalla build finché inutilizzate. Non vincolare i test a questo inventario. Non applicare i tagli iniziali a nuove foto. Caricare il nuovo file autorizzato, già orientato, senza metadati personali, scritte con recapiti o barre, entro 6 MiB e idealmente a 2× lo slot. Selezionarlo, cambiare l’alt, salvare, riaprire, verificare anteprima e sito compilato prima di ritirare il precedente. File mancante, illeggibile o ritratto con meno di 1200×630 pixel utili bloccano la build. Nessun ripiego fisso.

Configurazione basata sui riferimenti Pages CMS per [componenti](https://pagescms.org/docs/configuration/components/), [campi e liste](https://pagescms.org/docs/configuration/fields/) e [media](https://pagescms.org/docs/configuration/media/). Verificare salvataggio e riapertura reali sul ramo di prova.

## Configurazione integrale

Copiare il solo blocco seguente in `.pages.yml` alla radice. Il formato dei file è dedotto dall’estensione.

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
    label: Motori di ricerca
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
      - {name: title, label: Titolo, type: string, required: true}
      - {name: text, label: Testo, type: text, required: true}
  opening:
    type: object
    label: Apertura
    fields:
      - {name: title, label: Titolo, type: string, required: true}
      - {name: intro, label: Situazione, type: text, required: true}
      - {name: aim, label: Obiettivo, type: text, required: true}
      - {name: image, component: photo, required: true}
  example:
    type: object
    label: Esempio pratico
    fields:
      - {name: title, label: Titolo, type: string, required: true}
      - {name: intro, label: Premessa, type: text, required: true}
      - {name: first, label: Primo momento, component: pair, required: true}
      - {name: next, label: Momento successivo, component: pair, required: true}
      - {name: check, label: Domanda di verifica, type: text, required: true}
      - {name: image, component: photo, required: true}
  work:
    type: object
    label: Organizzazione del lavoro
    fields:
      - {name: title, label: Titolo, type: string, required: true}
      - {name: items, label: Attività, component: pair, required: true, list: {min: 1, max: 6}}

content:
  - name: site
    label: Identità e navigazione
    type: file
    path: src/content/site.yml
    fields:
      - {name: name, label: Nome e cognome, type: string, required: true}
      - {name: brand, label: Nome del sito, type: string, required: true}
      - {name: role, label: Ruolo, type: string, required: true}
      - {name: logo, label: Marchio e icona, component: photo, required: true}
      - name: nav
        type: object
        label: Navigazione
        required: true
        fields:
          - {name: contexts, label: Scelta del settore, type: string, required: true}
          - {name: method, label: Modalità, type: string, required: true}
          - {name: profile, label: Profilo, type: string, required: true}
          - {name: privacy, label: Informativa, type: string, required: true}
      - {name: action, label: Azione principale, type: string, required: true}
      - name: ui
        type: object
        label: Comandi ed etichette
        required: true
        fields:
          - {name: skip, label: Salto al contenuto, type: string, required: true}
          - {name: primary, label: Nome del menu principale, type: string, required: true}
          - {name: secondary, label: Nome della navigazione in fondo, type: string, required: true}
          - {name: open, label: Apertura menu, type: string, required: true}
          - {name: close, label: Chiusura menu, type: string, required: true}
          - {name: back, label: Ritorno in alto, type: string, required: true}
          - {name: returnHome, label: Destinazione del marchio, type: string, required: true}
          - {name: profileLink, label: Link al profilo, type: string, required: true}
          - {name: methodLink, label: Link al confronto, type: string, required: true}
          - {name: exampleLabel, label: Introduzione alla scena, type: string, required: true}
          - {name: checkLabel, label: Introduzione alla verifica, type: string, required: true}
      - {name: legalLine, label: Dati professionali facoltativi, type: string}

  - name: guide
    label: Orientamento e percorso di Alice
    type: file
    path: src/content/guide.yml
    fields:
      - {name: seo, component: metadata, required: true}
      - name: hero
        label: Apertura
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Introduzione, type: text, required: true}
          - {name: question, label: Domanda per la scelta, type: string, required: true}
          - {name: image, component: photo, required: true}
      - name: method
        label: Confronto delle modalità
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Introduzione, type: text, required: true}
          - {name: consulting, label: Consulenza, component: pair, required: true}
          - {name: classroom, label: Aula, component: pair, required: true}
          - {name: onsite, label: Affiancamento, component: pair, required: true}
          - {name: medical, label: Studio medico, component: pair, required: true}
      - {name: timing, label: Durata comune a tutti i percorsi, component: pair, required: true}
      - name: profile
        label: Profilo di Alice
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: intro, label: Introduzione, type: text, required: true}
          - {name: text, label: Esperienza, type: text, required: true}
          - {name: principle, label: Principio, type: string, required: true}
          - {name: trainingLink, label: Link agli studi, type: string, required: true}
          - {name: image, label: Ritratto e copertina social, component: photo, required: true}
      - name: education
        label: Formazione di Alice
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: items, label: Tappe, component: pair, required: true, list: {min: 1, max: 10}}
      - {name: prompt, label: Invito al contatto, type: text, required: true}

  - name: center
    label: Centri estetici
    type: file
    path: src/content/center.yml
    fields:
      - {name: label, label: Nome breve per la navigazione, type: string, required: true}
      - {name: seo, component: metadata, required: true}
      - {name: hero, component: opening, required: true}
      - {name: example, component: example, required: true}
      - {name: work, component: work, required: true}
      - {name: duration, label: Durata specifica se confermata, type: text}
      - {name: trust, label: Esperienza e ruolo di Alice, type: text, required: true}
      - {name: prompt, label: Invito al contatto, type: text, required: true}

  - name: clinic
    label: Studi medici e cliniche
    type: file
    path: src/content/clinic.yml
    fields:
      - {name: label, label: Nome breve per la navigazione, type: string, required: true}
      - {name: seo, component: metadata, required: true}
      - {name: hero, component: opening, required: true}
      - {name: example, component: example, required: true}
      - {name: work, component: work, required: true}
      - {name: duration, label: Durata specifica se confermata, type: text}
      - {name: trust, label: Esperienza e ruolo di Alice, type: text, required: true}
      - {name: prompt, label: Invito al contatto, type: text, required: true}

  - name: training
    label: Società di formazione
    type: file
    path: src/content/training.yml
    fields:
      - {name: label, label: Nome breve per la navigazione, type: string, required: true}
      - {name: seo, component: metadata, required: true}
      - {name: hero, component: opening, required: true}
      - {name: example, component: example, required: true}
      - {name: work, component: work, required: true}
      - {name: duration, label: Durata specifica se confermata, type: text}
      - {name: trust, label: Esperienza e ruolo di Alice, type: text, required: true}
      - {name: prompt, label: Invito al contatto, type: text, required: true}

  - name: contact
    label: Recapiti e privacy
    type: file
    path: src/content/contact.yml
    fields:
      - {name: title, label: Titolo, type: string, required: true}
      - {name: caution, label: Avvertenza sui dati personali, type: text, required: true}
      - name: channels
        label: Recapiti
        type: object
        required: true
        fields:
          - name: email
            label: Indirizzo email
            type: string
            required: true
            pattern: '^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$'
          - name: phone
            label: Telefono con prefisso italiano
            type: string
            required: true
            pattern: '^[+]39( ?[0-9]){6,13}$'
          - {name: emailLabel, label: Invito alla posta, type: string, required: true}
          - {name: phoneLabel, label: Invito alla chiamata, type: string, required: true}
          - {name: chatLabel, label: Invito a WhatsApp, description: Lascia vuoto per disattivare il collegamento., type: string}
          - {name: reply, label: Tempo di risposta alla sola email, type: text}
      - name: copy
        label: Copia dei recapiti
        type: object
        required: true
        fields:
          - {name: email, label: Comando per email, type: string, required: true}
          - {name: phone, label: Comando per telefono, type: string, required: true}
          - {name: emailSuccess, label: Conferma per email, type: string, required: true}
          - {name: phoneSuccess, label: Conferma per telefono, type: string, required: true}
          - {name: failure, label: Copia non riuscita, type: text, required: true}
      - {name: fallback, label: Istruzioni senza JavaScript, type: text, required: true}
      - {name: error, label: Recapiti non disponibili, type: text, required: true}
      - name: privacy
        label: Informativa
        type: object
        required: true
        fields:
          - {name: title, label: Titolo, type: string, required: true}
          - {name: items, label: Paragrafi, component: pair, required: true, list: {min: 1, max: 10}}
          - {name: providerLabel, label: Link al fornitore, type: string, required: true}
          - {name: providerUrl, label: URL informativa del fornitore, type: string, required: true, pattern: '^https://.+'}
          - {name: contactLink, label: Link ai recapiti per richieste sui dati, type: string, required: true}
```
