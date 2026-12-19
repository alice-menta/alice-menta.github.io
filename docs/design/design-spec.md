# Alice Menta · Direzione creativa e specifica del sito

## A due voci

Una cliente telefona al centro. Quando arriva, deve raccontare tutto da capo? In questa piccola scena si vedono l’organizzazione, l’ascolto e il ruolo di chi lavora alla reception. È il punto di partenza del sito. Chi legge riconosce una situazione del proprio lavoro e Alice risponde con un gesto che si può provare.

La pagina si impagina come un’intervista. Le domande hanno il respiro di una rivista, le risposte la precisione di un appunto di lavoro. Una sottile riga orizzontale, interrotta da uno spazio, riprende il vuoto che attraversa la M del marchio. A sinistra si apre la domanda, a destra si legge la risposta. Sul telefono si ritrovano una sotto l’altra. La riga ricompare soltanto nell’indice dei servizi, nei principi di Alice e nei contatti.

Il ritratto guarda chi legge. Poi si entra nel centro, si assiste a una lezione e ci si siede al tavolo con Alice. Il colore viene dalla giacca che indossa in aula. Evitare foglie di menta, oro, sigilli, fotografie di repertorio, finti biglietti da visita, griglie di riquadri identici e promesse di risultati. Il lavoro delle persone è la materia visiva del progetto.

**Obiettivo.** Un titolare, un medico o chi organizza corsi deve riconoscere il tipo di intervento che gli serve e raggiungere Alice direttamente. La voce è in prima persona, dà del tu, distingue cliente e paziente. I verbi descrivono azioni osservabili. Le domande sono esempi editoriali, mai parole attribuite a clienti.

## Impianto e mappa

Sito di servizi professionali, lingua `it`. Astro nella versione stabile più recente all’avvio, output statico, nessun framework UI, CSS condiviso e poche righe di JavaScript vanilla per il menu e due interventi tipografici. Contenuto disponibile nell’HTML iniziale. GitHub Pages da `main` del repository `alice-menta/alice-menta.github.io` tramite GitHub Actions. Origine `https://www.alicementabeautyconsultant.com`, base `/`, URL di pagina con slash finale. `public/CNAME` entra solo nella fase di cambio DNS.

| URL | Voce e documento | Funzione |
| --- | --- | --- |
| `/` | `site.nav.home` · `home` | Riconoscere il problema e scegliere il servizio |
| `/chi-sono/` | `site.nav.about` · `about` | Conoscere Alice e leggere il percorso formativo |
| `/servizi/` | `site.nav.services` · `services` | Confrontare consulenza, aula, presenza in struttura e lavoro con gli studi |
| `/contatti/` | `site.nav.contact` · `contact` | Scrivere o chiamare |
| `/contatti/#privacy` | `site.nav.privacy` · `contact.privacy` | Leggere la nota sui dati dal footer di ogni pagina |

Ogni riferimento puntato corrisponde a un blocco di [copy.md](copy.md). Il [modello dei contenuti](content-model.md) definisce campi, dipendenze e configurazione da copiare. I componenti possiedono il layout, mai il testo. Anche alt, nomi accessibili, SEO e immagini sono dati editoriali. Le scritte già impresse nelle foto e nel logo fanno parte dei rispettivi file sostituibili.

## Colore

I valori riportano il contrasto WCAG in sRGB a piena opacità, arrotondato a due decimali. L’ordine delle tre colonne è sempre carta, calcare, fondo del marchio.

| Token | Hex | Uso | Su carta | Su calcare | Su fondo del marchio |
| --- | --- | --- | ---: | ---: | ---: |
| `paper` | `#F8F5F0` | Sfondo principale, testo su accento | — | — | — |
| `stone` | `#EEE6DC` | Superficie secondaria e chiusure | — | — | — |
| `brand-surface` | `#F4F4F4` | Testata, uguale al bordo del JPEG originale | — | — | — |
| `ink` | `#25211F` | Titoli e testo corrente | 14,67 | 12,91 | 14,51 |
| `muted` | `#5E554F` | Ruolo, note, informazioni di servizio | 6,69 | 5,88 | 6,61 |
| `rust` | `#A03919` | Link, pulsante, focus e parola in evidenza | 6,24 | 5,49 | 6,17 |
| `rust-deep` | `#7E2B13` | Hover e pressione | 8,61 | 7,58 | 8,52 |
| `rule` | `#CCBFB3` | Solo separatori ornamentali, mai segnale unico | — | — | — |

Sul pulsante ruggine il testo carta raggiunge 6,24:1, su ruggine scuro 8,61:1. L’unica fascia satura usa carta su ruggine e il pulsante inverso usa ruggine su carta. Controlli, segni di apertura e indicatori di stato usano `ink`, `rust` o `paper` sul rispettivo fondo ammesso. Soglia minima 4,5:1 per tutto il testo vivo, 3:1 per bordi funzionali e focus. Nessun testo sopra le fotografie. Niente opacità ridotta per link già visitati.

## Tipografia

[Newsreader](https://fontsource.org/fonts/newsreader) riprende il contrasto tra aste del monogramma e si legge bene anche nelle domande lunghe. [DM Sans](https://fontsource.org/fonts/dm-sans) dà alle risposte una voce diretta. Usare `@fontsource-variable/newsreader` e `@fontsource-variable/dm-sans`, WOFF2 Latin locali, tondo e vero corsivo per Newsreader, solo tondo per DM Sans. Includere accenti italiani, apostrofo curvo e ®. `font-display: swap`, niente sintesi. Fallback Georgia, serif e Arial, sans-serif rispettivamente.

| Stile | Famiglia e peso | px a 375 / 768 / 1440 | Interlinea | Spaziatura lettere |
| --- | --- | --- | --- | --- |
| Frase dei principi | Newsreader 450 | 44 / 64 / 88 | 1,04 | −0,035 em |
| H1 | Newsreader 450 | 40 / 52 / 72 | 1,04 | −0,035 em |
| H2 | Newsreader 450 | 34 / 44 / 54 | 1,09 | −0,025 em |
| Domanda o citazione | Newsreader 400 corsivo | 25 / 30 / 36 | 1,18 | −0,012 em |
| H3 e nomi dei servizi nell’indice | DM Sans 600 | 19 / 21 / 23 | 1,28 | −0,015 em |
| Apertura | DM Sans 400 | 18 / 19 / 21 | 1,5 | −0,01 em |
| Corpo, liste e FAQ | DM Sans 400 | 16 / 17 / 18 | 1,58 | 0 |
| Menu, link e azioni | DM Sans 600 | 16 / 16 / 16 | 1,35 | 0 |
| Note e ruolo | DM Sans 500 | 14 / 14 / 15 | 1,5 | 0,015 em |

Convertire in rem con base 16. Interpolare linearmente con `clamp` tra le tre misure, arrestarsi agli estremi. A 320 px H1 minimo 36 px. Corpo massimo 62ch, apertura 46ch, H1 18ch, H2 25ch. Bilanciare i titoli con `text-wrap: balance`, prosa con `pretty` se disponibile. Nessun a capo nei dati, nessun taglio a numero di righe. Consentire sillabazione italiana nel corpo e a capo di emergenza per email, titoli lunghi e zoom. Corsivo riservato alla voce di chi pone la domanda e alle citazioni autorizzate. Nessuna maiuscola imposta.

## Griglia e ritmo

- Usare spazi di 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 e 120 px, convertiti in rem. Lasciare 16 px tra paragrafi, 24 tra titolo e corpo, 32 tra corpo e azione. Sul telefono rispettivamente 12, 16 e 24.
- Da 1024 px, contenitore centrato di larghezza `min(100% - 128px, 1248px)` con 12 colonne e canali da 24 px. A 1440 i bordi sono a x 96 e 1344, colonne da 82. Nelle indicazioni seguenti gli intervalli sono inclusivi.
- Fra 768 e 1023 px, 8 colonne, margini 40 e canali 20. A 768 restano 688 px. Usare 4+4 per le coppie brevi e 3+5 per titolo e lista. Per le aperture seguire le eccezioni di pagina. Sotto 768 px, 4 colonne di costruzione, margini 20 e canali 12, un solo flusso di lettura. Margini 16 sotto 360 px. A 375 il testo dispone di 335 px.
- A 1440 × 900 l’apertura con testata occupa il primo schermo. Testata in flusso alta 96 px, apertura con altezza minima pari al resto di 100svh. Centrare verticalmente la composizione. A 768 testata 80, su telefono 72. Su schermi bassi e telefono il contenuto detta l’altezza, CTA prima della foto e foto visibilmente avviata se lo spazio lo consente. Nessun taglio per imporre la piega.
- Ogni capitolo principale presenta una sola idea, H2 in testa e una composizione completa. A 1440 × 900 mirare a uno schermo per capitolo, con 96 px di respiro sopra e sotto inclusi nella misura. Usare lo spazio restante per distribuire righe e immagine. Indice, FAQ o formazione possono condividere la chiusura nello stesso schermo terminale. Nessun vuoto di un’intera schermata dopo l’ultima riga. A tablet 80 px per lato verticale, a telefono 64. Minimi, mai altezze bloccate. Se cresce il contenuto, si allunga la sezione senza sovrapposizioni.
- Angoli a 0 per immagini e liste, 4 px per controlli e focus. Nessuna ombra. Divisori 1 px continui. La riga interrotta è una coppia di filetti da 1 px sulle due colonne con interruzione pari al canale. Sul telefono il filetto ha un’apertura di 12 px a tre quarti della larghezza. Si disegna con CSS, senza contenuto testuale generato.

## Fotografie

Tutti i 13 file sono stati esaminati. Il ritratto è `home-02.jpg`, mentre `home-01.jpg` mostra un interno. I nomi di sinistra identificano le fonti e quelli di destra le copie in `src/assets/media/`. Coordinate in pixel dall’angolo superiore sinistro. Rapporti larghezza/altezza. Le percentuali indicano `object-position` orizzontale e verticale per `cover`. Dove indicato “intera” rispettare il rapporto intrinseco e usare `contain`. Usare colore naturale, nessun filtro, viraggio, duotone, sfumatura o didascalia.

| Fonte e dimensioni | Copia e collocazione | Inquadratura desktop, tablet e telefono |
| --- | --- | --- |
| `logo-01.jpg` 360×282 | `logo.jpg` · testata | Intera, larga 88 / 76 / 64 px. Conservare il fondo e la firma. |
| `home-02.jpg` 1280×853 | `portrait.jpg` · `home.hero` | 7:8 al 51% 42%, 3:2 a tablet, 5:4 a telefono. Ricci interi e occhi nel terzo alto. |
| `home-01.jpg` 1536×2048 | `reception.jpg` · `home.method` | 4:5 nell’area delle nicchie, 60% 100%. Tablet 4:5, telefono 3:2 allo stesso fuoco. Escludere la bocchetta in alto. |
| `servizi-03.jpg` 1200×1200 | `lecture.jpg` · `about.hero` | Quadrata intera alle tre larghezze. Preservare gesto, giacca e titolo proiettato. |
| `chi-sono-02.jpg` 215×609 | `speaker.jpg` · `about.values` | Intera, figura verticale isolata nel margine, larga al massimo 160 / 128 / 104 px. Mai sfondo o banda. |
| `servizi-04.jpg` 1154×1154 | `arch.jpg` · `services.hero` | 4:5 al 72% 45%, 2:1 al 60% 0% a tablet, 4:3 al 64% 0% su telefono. Mantenere la sommità dell’arco. |
| `servizi-02.jpg` 591×591 | `consultation.jpg` · `services.consulting` | Prima copia ritagliata x 0, y 0, 591×552 per escludere la barra inferiore. Poi intera, massimo 400 px. Conservare volto a sinistra e penna. |
| `home-04.jpg` 353×279 | `workshop.jpg` · `services.classroom` | Intera, inserto largo al massimo 224 / 180 / 168 px. Includere la prima fila. |
| `chi-sono-01.jpg` 1962×2048 | `entrance.jpg` · `services.onsite` | Vista ampia 5:4 al 50% 70%, 4:5 a tablet e 3:2 al 50% 65% su telefono. Lasciare visibili passaggio e panca. |
| `servizi-05.jpg` 642×642 | `office.jpg` · `services.medical` | Quadrata intera, massimo 416 px, scrivania e lettino nello stesso quadro. |
| `contatti-01.jpg` 1280×591 | `conversation.jpg` · `contact.hero` | Prima copia x 200, y 0, 880×564 per rimuovere bande nere laterali e barra bianca. Usarla intera, massimo 612 px. Mantenere entrambe le interlocutrici. |
| `home-03.jpg` 640×480 | Archivio | Schermo blu con marchio di terzi in primo piano. Escludere per evitare di suggerire una collaborazione. |
| `servizi-01.jpg` 2560×1706 | Archivio | Sfocatura astratta, senza soggetto leggibile. L’arco identifica meglio l’ambiente di lavoro. |

Per `reception.jpg` preparare una copia iniziale x 0, y 512, 1536×1536 prima dei tagli responsive. Così il condizionatore rimane fuori anche a 4:5. Usare copie senza metadati di posizione, orientate correttamente. Le dimensioni massime si intendono in pixel CSS, sempre entro la colonna e senza ingrandire file piccoli. Un’immagine statica non simula un link.

## Componenti e stati

**Testata.** Sfondo `brand-surface`, divisore inferiore, logo a sinistra verso `/`. Il link contiene l’immagine con alt e `site.ui.returnHome` visivamente nascosto. A destra nav con `site.ui.primary`, quattro link nell’ordine della mappa, distanza 32 px. Contatti è un link marcato da freccia diagonale. Pagina attiva con `aria-current=page` e linea ruggine di 2 px sempre presente. Link normali con sottolineatura al passaggio e focus. Nessuna barra fissa.

**Menu sotto 768 px.** Mostrare testo `ui.open` e due tratti da 18 px. Solo dopo l’inizializzazione sostituire la nav in flusso con il comando che apre un dialogo nativo a tutto schermo, fondo carta, titolo accessibile `ui.primary`, chiusura `ui.close` e quattro link verticali in Newsreader 34. Stesse destinazioni e stato corrente del desktop. `aria-controls` ed `aria-expanded` sincronizzati, primo focus sulla chiusura, Tab confinato nel dialogo, Esc e scelta chiudono, ripristino del focus al comando salvo navigazione a destinazione. Bloccare lo scorrimento esterno solo durante l’apertura. Al ritorno a desktop chiudere e liberare lo scroll. Senza JS mantenere i quattro link visibili e nascondere i comandi inattivi.

**Azioni.** Un solo pulsante pieno per gruppo, altezza minima 52, padding 16×24, ruggine su fondo chiaro come riempimento, testo carta. Su fascia ruggine invertire i colori. A 375 larghezza piena. Hover a `rust-deep` con spostamento verso l’alto di 2 px, pressione verso il basso di 1 px. Variante inversa in hover con fondo calcare e testo ruggine scuro. Secondaria come link ruggine con sottolineatura da 1 a 2 px e freccia che avanza di 3 px. Visitati invariati. Usare link per navigare, button solo per comandi. Nessuno stato disabilitato necessario.

**Righe e liste.** L’unica scheda è una riga di indice senza scatola, ombra o icona illustrativa. Un solo link avvolge domanda, titolo e freccia. Al passaggio la riga sale di 2 px, il titolo si sottolinea e la freccia avanza. Focus sull’intera riga. Principi e valori come lista di definizioni, fasi come elenco ordinato senza numeri stampati, attività come lista con breve tratto ruggine decorativo. Distanza 12 px tra voci, 24 tra righe complesse. Nessun elemento interattivo annidato.

**FAQ e testimonianze.** `details/summary` nativi indipendenti, inizialmente chiusi, area minima 56 px e domanda su più righe. Segno più che diventa meno all’apertura, testo sempre nel DOM, risposta in corpo fino a 60ch. Nessuna animazione dell’altezza. Se autorizzate, testimonianze in `blockquote` con firma nel footer della citazione, separate da filetti e mai a rotazione.

**Chiusura e footer.** La fascia di invito è il finale del capitolo precedente, H2 su colonne 1–8 e singola azione a destra su 9–12. A tablet 5+3, a telefono impilare con 24 px di distanza. Padding verticale 64 / 48 / 40. Fondo ruggine su Home e Servizi, calcare su Chi sono, assente in Contatti. Footer carta, 64 px sopra e sotto, nome e ruolo sulle colonne 1–4, nav secondaria 5–7, email e telefono 8–12. Ultima riga con `legalLine` se presente, privacy e `ui.back` verso `#top`. A tablet identità e nav 4+4 poi recapiti, a telefono una colonna. Rispettare un ordine DOM sensato e identico per tastiera. Nessuna data, social o indirizzo aggiunto.

**Iconografia e focus.** Solo frecce, segni menu e più/meno in SVG inline o CSS, tratto 1,5 px, box 20×20, `currentColor`, nascosti alle tecnologie assistive. WhatsApp è un collegamento testuale. Contorno di focus visibile da 3 px, offset 4, ruggine sul chiaro e carta sulla fascia. Non tagliarlo con overflow. Ogni bersaglio autonomo almeno 44×44, 8 px fra bersagli vicini.

## Movimento

- Ingresso comune una volta per caricamento. Con `prefers-reduced-motion: no-preference` titolo e apertura da 8 px sotto e opacità 0,8 a posizione finale in 420 ms. Azione dopo 70 ms per 300 ms. La fotografia già visibile passa da scala 1,025 a 1 nel proprio quadro in 620 ms. Curva `cubic-bezier(.22,1,.36,1)`. Nessuna attesa di font, JS o scroll per mostrare il contenuto principale.
- Interazioni da 160 ms, curva `cubic-bezier(.2,0,.2,1)`, pressione 90 ms. Hover animato solo con puntatore preciso e capace di hover. Il logo, unica immagine collegata, passa a 1,02 in 200 ms. Apertura menu da 6 px in 180 ms, chiusura immediata. Focus sempre istantaneo.
- Momenti distintivi descritti nelle singole pagine. Un unico `IntersectionObserver`, soglia 0,25 sul gruppo delle righe, avvia una volta i due accenti di Home e Chi sono e poi smette di osservarli. Solo decorazione e cambio tra colori già accessibili. Su Servizi e Contatti bastano stati CSS. Niente ingressi ripetuti delle sezioni, parallasse, scroll forzato o loop.
- Con movimento ridotto, assenza di JS o API indisponibile, testi e immagini nella posizione definitiva, righe intere, enfasi finale già applicata. Disattivare trasformazioni, transizioni, animazioni e scorrimento dolce. Mantenere variazioni istantanee di sottolineatura, focus e segno di apertura.

## Percorso per pagina

Le misure e i fuochi della tavola fotografica valgono per ogni riga. Salvo eccezioni esplicite, a tablet usare la coppia 4+4 e a telefono titolo, testo, azione, immagine. Testata, ingresso, footer e `seo` sono comuni. Le sezioni senza foto sono composizioni tipografiche intenzionali.

### Home

1. **`home.hero`, carta.** Testo 1–6, `home-02.jpg` 7–12. Titolo in tre o quattro righe, apertura, pulsante verso `/servizi/`. A 1440 il ritratto misura circa 612×699. A 768 impilare su 8 colonne, testo largo al massimo 620 e ritratto orizzontale. A 375 CTA prima del ritratto. Il viso è il primo punto di attenzione insieme al titolo.
2. **`home.method`, calcare.** `home-01.jpg` 1–5, domanda, esempio, tre passaggi e link verso `/chi-sono/` su 7–12. Titoli dei passaggi allineati in una colonna stretta a fianco delle spiegazioni. A tablet foto 1–3 e testo 4–8, passaggi impilati. A telefono foto tra esempio e passaggi, link alla fine. Il testo rimane leggibile senza interazione.
3. **`home.directory`, carta.** H2 1–6, destinatari 7–12. Sotto, quattro righe a tutta griglia, con `services.{chiave}.question` in corsivo 1–6, `title` 7–11, freccia 12. Ciascuna apre il frammento del servizio. A tablet 4+4, a telefono domanda e risposta sulla stessa verticale, freccia a destra. **Momento Home** al primo incontro con l’indice, un sottile tratto ruggine percorre i primi 48 px del filetto della risposta in 360 ms, con ritardo di 70 ms tra righe. Il testo resta fermo.
4. **`home.voices`, solo con contenuti.** H2 1–4, citazioni 5–12, a tablet 3+5 e a telefono una colonna con firma sotto ogni testo. Nessuna traccia se vuoto.
5. **`home.closing`.** Fascia ruggine verso `/contatti/`. Nessuna immagine aggiuntiva.

### Chi sono

1. **`about.hero`, carta.** Testo 1–6, `servizi-03.jpg` 7–12. Dopo H1, `site.role`, apertura e secondo paragrafo. L’azione va a `#formazione`. A tablet testo su otto colonne e foto centrata entro 600 px. A telefono tenere l’azione subito dopo l’introduzione, poi secondo paragrafo e foto intera.
2. **`about.vision`, calcare.** H2 in testa, tre righe con i principi in Newsreader 1–6 e i gesti corrispondenti 7–12, allineamento alla prima linea di base. A tablet 4+4, sul telefono coppie verticali. **Momento Chi sono** le tre espressioni passano in sequenza da inchiostro a ruggine, 320 ms ciascuna con intervallo di 120 ms. Mantenere il colore finale. La cliente che esita dà continuità alle risposte.
3. **`about.values`, carta.** H2 1–4 e figura `chi-sono-02.jpg` sotto il titolo allineata al bordo sinistro. Cinque coppie termine e spiegazione 6–12 con filetti. A tablet 3+5. A telefono titolo sopra, figura stretta fra titolo ed elenco, allineata a sinistra. Non stirare la foto per riempire il margine.
4. **`about.training`, `#formazione`.** H2 1–4, percorso 5–12 in ordine di fonte con H3 e un paragrafo per tappa. A tablet 3+5 e a telefono sequenza lineare. Tutto aperto e stampabile. Divisori sottili, nessuna linea del tempo con date presunte.
5. **`about.closing`.** Fascia calcare verso `/servizi/`.

### Servizi

1. **`services.hero`, carta.** Colonne 1–6 per H1, introduzione, azione verso `/contatti/` e indice di quattro link testuali con freccia verso il basso. `servizi-04.jpg` su 8–12. Nav locale denominata da `indexLabel`. A tablet titolo, testo e azione a tutta larghezza, indice su due colonne e arco panoramico sotto. A telefono indice verticale prima dell’immagine. Ogni voce usa il titolo della sezione collegata.
2. **`services.consulting`, `#consulenza`.** Calcare. Titolo e domanda 1–5, poi `servizi-02.jpg`. Introduzione, H3 `focus` e `items` su 7–12. A tablet 4+4. Sul telefono mostrare titolo, domanda, intro, foto e lista.
3. **`services.classroom`, `#aula`.** Carta. H2 e domanda a sinistra 1–6, `home-04.jpg` sotto come inserto. A destra 7–12, esempio introduttivo e lista di temi separati da filetti. A tablet 4+4. Sul telefono inserto tra esempio e temi, allineato al margine iniziale. Il piccolo formato permette di vedere le persone in aula senza sgranare la foto.
4. **`services.onsite`, `#affiancamento`.** Calcare. H2, domanda, intro e lista 1–6, `chi-sono-01.jpg` 7–12 centrata verticalmente. A tablet 4+4 e a telefono foto dopo la domanda, poi testo e attività.
5. **`services.medical`, `#studi-medici`.** Carta. H2 e domanda su una riga di griglia 6+6, sotto `servizi-05.jpg` su 1–5, introduzione e punti 7–12. A tablet 4+4 su entrambe le righe. A telefono H2, domanda, testo, lista e foto. Nessun invito a prenotare prestazioni sanitarie.
6. **`services.faq`.** H2 1–4 e domande su 5–12. A tablet 3+5, a telefono flusso verticale. L’apertura di una voce lascia invariate le altre. **Momento Servizi** quando si sceglie un capitolo, anche dalla Home, `:target` traccia sotto il titolo una linea ruggine da 0 a 64 px in 380 ms. Rimane visibile finché il frammento è attivo. Lo stato riguarda i quattro capitoli, senza animare la FAQ.
7. **`services.closing`.** Fascia ruggine verso `/contatti/`.

### Contatti

1. **`contact.hero` e `site.channels`, carta.** Colonne 1–6 per H1, invito e tre collegamenti. Email e telefono mostrano etichetta e dato in chiaro su righe distinte. `reply` appartiene alla sola email. WhatsApp è un link con freccia diagonale. `contatti-01.jpg` 7–12, allineata al gruppo dei recapiti. A tablet testo e recapiti su otto colonne, foto sotto. Su telefono mostrare i tre canali prima dell’immagine e consentire il ritorno a capo dell’email. **Momento Contatti** nella composizione a due voci le etichette sono in DM Sans e i dati in Newsreader 30 / 32 / 36 px. Al focus o hover il filetto sotto il dato si colora da sinistra a destra in 240 ms, mentre la freccia segue la direzione del gesto. Il dato resta selezionabile. Nessun modulo, mappa o app incorporata.
2. **`contact.privacy`, `#privacy`, calcare.** H2 1–4, paragrafi con H3, link al fornitore e recapito `site.channels.email` 5–12. A tablet 3+5, sul telefono una colonna. Tutto leggibile senza aprire pannelli. Footer subito dopo, senza ulteriore invito.

## Ricerca, anteprime e dati strutturati

- Valori finali in `home.seo`, `about.seo`, `services.seo` e `contact.seo` di [copy.md](copy.md). Prendere `title` e `description` integralmente, senza suffisso automatico. `lang=it`, UTF-8, viewport scalabile, theme color carta. Canonical assoluto da `site` Astro e percorso normalizzato, senza parametri o hash. Sitemap XML con i quattro URL, `robots.txt` con indirizzo assoluto della sitemap. Mantenere `/home-page/` come alias statico verso `/` con canonical di Home, noindex e link visibile `site.ui.returnHome`. Escluderlo dalla sitemap. Nessun controllo sugli URL dell’host di Google.
- Open Graph usa `website`, `it_IT`, `site.brand`, titolo, descrizione e URL canonico. Generare con `getImage` un JPEG 1200×630 da `home.hero.image`, taglio orizzontale centrato con priorità in alto, volto completo, senza testo aggiunto. Pubblicare URL assoluto, dimensioni e alt della foto. Riutilizzarli per `summary_large_image`. Favicon PNG 64×64 dal logo intero centrato sul suo fondo quadrato, senza ridisegnare il marchio.
- JSON-LD serializzato in sicurezza in fase di build. Su tutte le pagine `Person` con `@id` assoluto `/#alice`, `name`, `jobTitle`, `email` e `telephone` normalizzato da `site`, `url` verso Chi sono e ritratto ottimizzato assoluto. Su Servizi aggiungere al grafo un [Service](https://schema.org/Service) per intervento con `@id` e `url` pari al relativo URL assoluto con frammento, `name` e `serviceType` dal titolo, `description` da intro, `provider` riferito a `/#alice`. [ProfessionalService](https://schema.org/ProfessionalService) è deprecato. Nessuna sede, prezzo, valutazione, titolo medico o area geografica inventata.
- Nessun tracker, cookie, embed, chiamata esterna di font o caricamento anticipato di WhatsApp. Nessun banner. La [registrazione degli IP da parte dell’hosting](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) è menzionata nella nota. Verificare con la titolare le informazioni effettive prima del lancio, secondo le [indicazioni del Garante](https://www.garanteprivacy.it/home/principi-fondamentali-del-trattamento) e le [FAQ sui cookie](https://www.garanteprivacy.it/faq/cookie).

## Accessibilità e prestazioni

- Obiettivo WCAG 2.2 AA. Skip link `site.ui.skip` primo al Tab, destinazione `main` focalizzabile, `#top` in cima. Un H1, poi H2 e H3 senza salti. Landmark denominati, `address` per i recapiti, alt da CMS e SVG decorativi esclusi dall’albero accessibile. Frammenti con `scroll-margin-block-start` 24 px e destinazione focalizzabile con `tabindex=-1`. Non spostare il focus al caricamento ordinario.
- Verificare tastiera in entrambe le direzioni, Esc, lettore di schermo, modalità contrasto elevato, zoom 200%, reflow a 320 CSS px, riduzione movimento e JS spento. Nessun contenuto esclusivo di hover, testo tagliato, scroll orizzontale o focus occultato. Provare le CTA su dispositivo senza inviare messaggi o chiamare.
- `astro:assets` con dimensioni intrinseche, box a rapporto riservato e `Picture` AVIF e WebP, fallback JPEG. Larghezze candidate 320, 480, 640, 768, 960, 1200 e originale fino a 1440, filtrate per sorgente e limite di 2× lo slot. Inserire larghezze dedicate 104, 128, 160, 168, 180, 208, 224 e dimensione naturale per i piccoli inserti, 64, 76, 88, 128, 152 e 176 per il logo. Non ingrandire. `sizes` segue la larghezza misurata per breakpoint, compresi limiti degli inserti. Per il ritratto considerare i pixel persi dal ritaglio verticale, generare varianti già ritagliate per rapporto con `getImage` quando serve. Nessun doppio download desktop/mobile.
- Un’unica foto di apertura eager ad alta priorità. Logo eager a priorità normale, altre immagini lazy e decodifica asincrona. Precaricare solo il tondo principale se migliora LCP. Obiettivo per foto principale 180 KiB mobile e 260 KiB desktop, altre foto entro 160 KiB ciascuna. Font complessivi entro 150 KiB, CSS entro 25 KiB gzip, JS entro 5 KiB gzip, primo schermo mobile entro 500 KiB trasferiti a cache fredda. Niente librerie di animazione.
- Sulla build di produzione misurare la mediana di tre corse Lighthouse mobile per URL e richiedere Performance ≥ 95, Accessibilità 100, Best Practices ≥ 95, SEO 100. LCP ≤ 2,5 s, CLS ≤ 0,05, TBT ≤ 150 ms. INP obiettivo ≤ 200 ms quando esistono dati reali, senza installare telemetria. Il controllo manuale delle foto, dei percorsi e dell’accessibilità rimane obbligatorio.
