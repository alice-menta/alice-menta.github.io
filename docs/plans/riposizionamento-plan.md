# Alice Menta · Piano del riposizionamento (sito v3)

- Fonte: brief di Alice ricevuto il 2026-12-21 (obiettivo, posizionamento, quattro aree, Metodo GUIDA™, destinatari, esperienza, menu, stile, messaggio finale).
- Sostituisce il piano v2, archiviato in `archivio/sito-v2-plan.md`. Le fasi di rilascio e dominio ancora aperte sono riportate nella fase 5.
- Ramo di lavoro: `feat/initial-site`. Il deploy parte solo da `main`.

## 1. Architettura e modello dei contenuti

- Posizionamento: «Consulente strategica, formatrice e business coach per centri estetici, centri medico-estetici e medici». Clinic Manager per dieci anni fino a novembre 2026: raccontato al passato, come fondamento dell'approccio.
- Principio guida: «Le persone fanno la differenza, il metodo dà direzione e l'organizzazione permette di ottenere risultati.»
- Filo conduttore: la formazione è uno strumento, la consulenza è un percorso, l'affiancamento trasforma le conoscenze in comportamenti. Sapere, saper fare, saper essere restano.
- Pagine e percorsi:
  - `/` Home · `/chi-sono/` · `/consulenza-strategica/` · `/persone-e-leadership/` · `/formazione/` · `/metodo-guida/` · `/affiancamento/` · `/contatti/`.
  - Destinatari: `/centri-estetici/` (centri estetici e wellness), `/studi-medici/` (studi medici e centri medico-estetici), `/societa-di-formazione/` (academy e società di formazione).
  - Raccolta estendibile `/progetti/` e `/progetti/<file>/` per corsi, laboratori, progetti, collaborazioni e approfondimenti sul Metodo GUIDA™, gestita da CMS come collezione di file.
  - `/chi-sono/` e `/contatti/` diventano pagine vere e conservano i frammenti storici (`#formazione`, `#privacy`). Gli alias `home-page` e `servizi` restano reindirizzamenti.
- Metodo GUIDA™: identità visiva propria (fondo, colore d'accento e marchio testuale dedicati, coordinati con la palette del sito), slot per il logo ufficiale, fasi approfondibili, rimando al libro in arrivo.
- [x] Leggere il brief, l'architettura v2, i percorsi e lo schema dei contenuti esistenti.
- [x] Fissare lo schema YAML di ogni pagina e il contratto dei componenti di sezione in [v3-contract.md](../design/v3-contract.md).

## 2. Testi

- [x] Scrivere i testi di tutte le pagine nei file `src/content/*.yml` secondo lo schema, nella voce di Alice (prima persona, concreta, non commerciale).
- [x] Segnare come `[Da completare con Alice]` i soli contenuti che il brief non fornisce: significato di REAM e delle cinque fasi di GUIDA.
- [x] Rivedere i testi rispetto al brief: quattro aree complete, tre destinatari, citazione sulla consulenza autentica, messaggio finale.

## 3. Implementazione

- [x] Percorsi, schemi zod, caricatore dei contenuti e metadati per le nuove pagine.
- [x] Componenti di sezione riutilizzabili e viste delle pagine.
- [x] Pagina Metodo GUIDA™ con identità dedicata.
- [x] Raccolta progetti con indice e pagine di dettaglio.
- [x] Testata con il nuovo menu a otto voci, piè di pagina e menu mobile.
- [x] Configurazione CMS (`.pages.yml`) per pagine e collezione.
- [x] Aggiornare i test unitari e e2e e far passare `npm run check`, `npm test` e `npm run build`.

## 4. Verifica

- [x] Controllo visivo in Chrome (home e Metodo GUIDA) e controllo automatico a 1440, 1024, 768 e 390 px delle sei pagine principali.
- [x] Gate della skill di design sul sito compilato: corretti focus, contrasto, griglie e titoli del footer; restano aperti i controlli in conflitto con design-spec (altezza naturale delle sezioni, sezioni senza foto).
- [x] Commit sul ramo di lavoro.

## 5. Contenuti da Alice, rilascio e dominio

- [x] Ricevere da Alice e inserire: filosofia REAM™, cinque fasi di GUIDA, tre livelli, dieci convinzioni, origine del metodo e logo del Metodo GUIDA®; palette del sito ricavata dai colori del logo.
- [ ] Ricevere da Alice le fotografie in aula, in consulenza e in struttura, e verificare il permesso per le foto scattate nel vecchio centro.
- [ ] Ricevere da Alice le modalità di formazione del metodo, i dati del libro (titolo, uscita, dove acquistarlo) e la conferma del nome della fase I (“Incontra la mappa” o “Incontra la persona”).
- [ ] Sostituire tutti i segnaposto `[Da completare con Alice]` e far approvare ad Alice i testi.
- [ ] Confermare con Alice diritti sulle fotografie, recapiti, uso di WhatsApp e informativa privacy (dati reali di titolare, finalità e conservazione).
- [ ] Pubblicare su `https://alice-menta.github.io/` senza `public/CNAME` e verificare pagine, alias, ancore e recapiti.
- [ ] Passaggio al dominio `www.alicementabeautyconsultant.com` secondo la fase 4 di `archivio/sito-v2-plan.md` (verifica dominio, CNAME, HTTPS, ripristino).
