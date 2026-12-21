# Alice Menta · Piano di implementazione del sito v2

## 1. Adattamento delle fondamenta · Un solo implementatore

### 1.1 Perimetro e migrazione

- Responsabile unico dell’integrazione per tutta la fase 1, comprese le correzioni condivise. Astra verifica in lettura. Input [specifica](../design/design-spec.md), [testi](../design/copy.md), [modello](../design/content-model.md), [piano v1 archiviato](archivio/sito-v1-plan.md), tre revisioni e codice v1.
- [x] Registrati in `docs/dev-notes.md` i tentativi iniziali con Node 26 disponibile: installazione da lockfile bloccata dal compilatore in uso e dal registro npm, quattro comandi bloccati a monte. Verifica con Node 24 di `.nvmrc` ancora aperta.
- [x] Conservare Astro statico senza framework UI, TypeScript strict, base `/`, slash finale, `site` uguale a `https://www.alicementabeautyconsultant.com`, GitHub Pages con Actions esistente e assenza di `public/CNAME` fino al cambio DNS.
- [x] Confrontare i dati correnti con le fonti e salvaguardare gli aggiornamenti editoriali confermati prima di ritirare i moduli v1, senza modificare `_source`, archivio e revisioni.
- Accettazione con piano di migrazione coerente con le decisioni KEEP, ADAPT e REWRITE e nessuna installazione di framework o librerie di animazione.

### 1.2 Dati, CMS e destinazioni

- File di competenza `.pages.yml`, `src/content/**`, `src/lib/{content,routes}.ts`, `tests/content.test.ts`. Input 1.1.
- [x] Trasferire la configurazione integrale e i sei blocchi YAML in `site.yml`, `guide.yml`, `center.yml`, `clinic.yml`, `training.yml` e `contact.yml`, migrando i valori reali dei recapiti nella sola sorgente prevista.
- [x] Adattare loader e schemi stretti con cache di build, errori privi di dati personali, normalizzazione dei facoltativi e validazione delle liste e di ogni oggetto annidato.
- [x] Centralizzare chiavi, URL, frammenti, alias, ordine delle attività e dei formati, risoluzione della durata e provenienza di etichette, immagini, alt, SEO e nomi accessibili.
- [x] Provare con dati isolati campi assenti e imprevisti, modifiche del CMS, recapiti invalidi o duplicati in altri campi, liste riordinate, nomi lunghi, durate specifiche e disattivazione di chat, risposta e riga legale.
- Accettazione con corrispondenza ricorsiva tra schema, sei file e moduli, zero testi italiani nei componenti e nessun URL derivato da titoli modificabili.

### 1.3 Immagini, griglia e collegamenti

- File di competenza `src/lib/{media,dist-media}.ts`, `src/components/{Photo,Icon,Action}.astro`, `src/styles/{tokens,base,layout,motion}.css` e `tests/media.test.ts`. Input 1.2.
- [x] Preservare resolver ricorsivo, controllo del case, cache senza attivare il getter tracciato, conversioni Astro, pulizia degli originali e sostituibilità delle immagini, mantenendo le copie già ritagliate.
- [x] Rendere obbligatorio il contesto documento e campo di ogni foto, aggiornare i nove slot usati, misure fluide, rapporti, fuochi, limiti intrinseci e priorità, ricavare cover e ritratto da `guide.profile.image`.
- [x] Aggiornare le scale responsive, i tre font locali, le superfici e le azioni mantenendo le griglie verificate e il centraggio dei pulsanti su più righe.
- [x] Sostituire tutti i divisori orizzontali con spazi e superfici ed eliminare filetti interrotti, bordi sotto i link, tratti di destinazione e vecchie animazioni anche negli stili locali.
- [x] Preparare lo stile condiviso e il componente `TextLink` per i link testuali con sottolineatura permanente sul solo testo, freccia, visitato, hover, focus, ritorno a capo e colori forzati, comprese le pagine di riserva.
- [x] Provare con fixture upload nuovo, mancante, minuscolo, estensione mista e copertina insufficiente, verificando larghezze e limiti anche tra i breakpoint.
- Accettazione con dati editoriali separati dalla resa, nessun inventario fisso imposto alle foto future e link riconoscibili già a riposo e in monocromia.

### 1.4 Recapiti e prova di assenza in produzione

- File di competenza `src/lib/contact-payload.ts`, `src/components/{ContactSection,ContactLinks,PrivacyNote}.astro`, `src/scripts/contacts.ts`, `tests/{contacts,dist-contacts}.test.ts`, `scripts/check-dist-contacts.mjs` e `package.json`. Input 1.2–1.3.
- [x] Ritirare la produzione diretta di href in `routes.ts`, footer, contatti e privacy e generare solo lato build la tupla versionata con valori, prefissi e chat opzionale codificata integralmente in Base64 UTF-8.
- [x] Realizzare l’unica sezione locale `#parliamone` con invito contestuale, cautela, fallback visibile, template inerte, area di stato e attributo codificato, senza duplicati in fondo alla pagina.
- [x] Ricostruire lato client link nativi validati e testo selezionabile con `wbr` dopo la chiocciola, freccia non comprimibile, istruzioni ed errori da CMS e promessa di risposta limitata all’email.
- [x] Attivare i comandi di copia solo con API disponibile, verificare dato esatto, risposta positiva, rifiuto, ripetizione, conservazione del focus e selezione manuale.
- [x] Testare codifica e decodifica, tupla corrotta, prefisso difforme, API mancanti e assenza dei prefissi nel JS compilato, senza dipendenze da menu e movimento.
- [x] Aggiungere il controllo ricorsivo della specifica in coda a `npm run build` dopo Astro, con errore bloccante per output assente, incompleto o contaminato e senza modificare il workflow Actions.
- [x] Dimostrare che il controllo fallisce su fixture isolate con email, numeri in più grafie, schemi e dominio vietati anche in bundle minificati, mappe, XML, file annidati senza estensione e binari.
- Accettazione con diagnostica senza valori, prova negativa riproducibile, fallback senza recapiti e nessun controllo condizionato all’esistenza di una build precedente.

### 1.5 Layout, alias e metadati

- File di competenza `astro.config.mjs`, `src/pages/**`, `src/layouts/SiteLayout.astro`, `src/components/{Header,Footer,Head,LegacyAlias,Timing}.astro`, `src/scripts/{menu,moments}.ts`, `src/lib/metadata.ts`, `tests/{contracts,metadata}.test.ts` e `tests/e2e/**`. Input 1.2–1.4.
- [x] Far comporre da `src/pages/index.astro` la vista Guide e da `src/pages/[slug].astro` con `getStaticPaths` le altre tre viste e i quattro alias, ritirando le vecchie route concorrenti.
- [x] Predisporre i quattro moduli vista della matrice con aperture e destinazioni CMS reali, CSS locali e composizione minima compilabile per verificare la struttura condivisa prima del passaggio di proprietà.
- [x] Montare nel layout azione locale anche su telefono, skip link, menu, slot di pagina, recapiti con `prompt` della pagina, nota privacy solo nella guida e footer comune.
- [x] Correggere ripristino del focus sugli hash locali nel dialogo e provare apertura, Esc, ridimensionamento, navigazione indietro e fallback senza `matchMedia`.
- [x] Conservare ingresso progressivo e soglia reale 0,25 per il singolo osservatore, sostituire i tratti con accenti tipografici e mantenere ogni contenuto leggibile a movimento ridotto.
- [x] Implementare alias statici con refresh, destinazioni corrette anche senza JS, link CMS, noindex, canonical, inoltro selettivo dei vecchi frammenti e filtro positivo della sitemap.
- [x] Aggiornare Head, robots, anteprime e grafo con Person su ogni pagina canonica e quattro Service solo nella guida, eliminando email, telefono e riferimenti di contatto anche dai tipi e dalle asserzioni precedenti.
- [x] Rimuovere componenti, stili e test obsoleti delle quattro pagine v1, trasferendo le verifiche pertinenti nei contratti condivisi e nel nuovo harness basato su `tests/e2e/chrome.mjs`.
- Accettazione con otto documenti HTML distinti, quattro soli canonical indicizzabili, comandi verdi e nessuna dipendenza residua dalle route v1 salvo la compatibilità.
- Verifiche ancora aperte: installazione con Node 24, build completa, scansione del nuovo `dist/`, prove in Chrome dei recapiti, del menu e degli alias. Riscontri isolati e causa del blocco in `docs/dev-notes.md`.

### 1.6 Revisione Astra e congelamento

- File in lettura quelli di fase 1. Il responsabile unico aggiorna `docs/dev-notes.md` e `README.md` per la futura implementazione. Input build completa della struttura comune e rapporti di test.
- [x] Documentare proprietà, import, contratti di viste e componenti, slot e priorità, ID riservati, hook di movimento, registro degli alias e sequenza dei test.
- [ ] Consegnare ad Astra schermate a 375×812, 768×1024 e 1440×900 di testata, menu applicabile, testo e link multilinea, recapiti con e senza JS, privacy, footer e link di riserva.
- [x] Verificare con Astra focus e Tab successivo, leggibilità dei canali, differenza tra link e separazioni, soglia del movimento, output della scansione e assenza di dati esposti negli artefatti.
- [x] Correggere i difetti condivisi, ripetere verifiche e schermate interessate e congelare i contratti prima di consegnare le viste.
- Accettazione con esito positivo di Astra sulla base comune. Nessuna approvazione implicita delle composizioni ancora da completare.

## 2. Pagine e sezioni in parallelo

### 2.1 Matrice di proprietà esclusiva

- Input 1.6 approvata. Quattro unità indipendenti assegnabili a due, tre o quattro implementatori. Ogni riga elenca tutti e soli i percorsi scrivibili dall’assegnatario nella fase 2.
- A · Guida · `src/views/Guide.astro`, `src/components/guide/**`, `src/styles/guide.css`, `tests/guide.test.ts`.
- B · Centri · `src/views/Center.astro`, `src/components/center/**`, `src/styles/center.css`, `tests/center.test.ts`.
- C · Studi · `src/views/Clinic.astro`, `src/components/clinic/**`, `src/styles/clinic.css`, `tests/clinic.test.ts`.
- D · Formazione · `src/views/Training.astro`, `src/components/training/**`, `src/styles/training.css`, `tests/training.test.ts`.
- Con due persone assegnare A+D e B+C, con tre A, B e C+D, con quattro una riga ciascuno. Nessuna doppia assegnazione. Le viste importano solo CSS locale e moduli condivisi, mai componenti o fogli di un’altra riga.
- Congelati configurazione, dipendenze, workflow, CMS, dati, foto, font, `src/pages/**`, layout, librerie, script, componenti comuni, CSS globali, test comuni ed e2e, documenti e ogni percorso fuori matrice. Solo il responsabile di fase 1 gestisce correzioni comuni in una finestra separata, poi ricontrolla tutte le viste coinvolte.
- [x] Registrare un solo proprietario per riga, confermare i confini e avviare 2.2, 2.4, 2.6 e 2.8 indipendentemente, con revisione immediata di ogni consegna.
- Accettazione per ogni riga con test Astro Container derivati dai dati, fixture isolate, nessun vincolo su lunghezze o titoli iniziali e nessuna modifica condivisa.

### 2.2 Guida e profilo · A

- File esclusivi della riga A. Input `guide`, attività ordinate, formati, sito e specifica.
- [x] Comporre scelta immediata delle tre attività accanto alla conversazione, confronto dei quattro formati, durata, profilo con ritratto e formazione aperta.
- [x] Collegare azione locale, frammenti del confronto, profilo e studi, attivare i due accenti tipografici e lasciare al layout recapiti e informativa.
- [x] Provare modifica dei nomi delle attività, dei titoli dei formati e dell’ordine delle tappe, mantenendo invariati link, hash e priorità della sola conversazione.
- Accettazione con i tre ingressi nella prima composizione, dati di formazione fedeli alla fonte e percorso breve per chi conosce già Alice.

### 2.3 Revisione Astra · Guida

- Input 2.2 e schermate complete a 375×812, 768×1024 e 1440×900. File A in lettura.
- [x] Verificare prima piega, interlocutrici senza bande, ritmo del confronto, ricci del ritratto, leggibilità delle qualifiche e accesso diretto ad Alice.
- [x] Provare navigazione e focus dai tre ingressi, confronto, formazione, recapiti e privacy anche senza JS e con movimento ridotto.
- Accettazione dopo riesame delle correzioni di A con nuove schermate alle tre larghezze.

### 2.4 Dalla cabina alla reception · B

- File esclusivi della riga B. Input `center` e contratti comuni.
- [x] Comporre apertura con arco, proposta rimasta aperta, gesti dei due ruoli, fotografia del banco e domanda sul valore delle proposte e dei percorsi acquistati.
- [x] Distinguere il colloquio con il titolare, il lavoro in aula e l’affiancamento, mostrare durata, firma, link al confronto e al profilo e azione locale.
- [x] Testare ordine di lettura, priorità, limiti di crop, liste modificate e durata specifica o comune con fixture.
- Accettazione con esempio riconoscibile e nessuna promessa di incremento delle vendite.

### 2.5 Revisione Astra · Centri

- Input 2.4 e schermate complete a 375×812, 768×1024 e 1440×900. File B in lettura.
- [x] Verificare sommità dell’arco, nicchie e fuoco mobile al 70%, due momenti della vendita, separazioni e leggibilità della verifica.
- [x] Provare tastiera, ritorno dal confronto, azione locale e invito coerente con il centro anche senza JS e con movimento ridotto.
- Accettazione dopo riesame delle correzioni di B con nuove schermate alle tre larghezze.

### 2.6 Dal medico alla reception · C

- File esclusivi della riga C. Input `clinic` e contratti comuni.
- [x] Comporre studio, esempio organizzativo e domanda clinica, verifica e fotografia di ascolto senza presentare Alice come medico.
- [x] Esporre lavoro in studio, limiti della parte online, durata, ruoli e azione verso il suggerimento di contatto pertinente.
- [x] Provare ordine delle due responsabilità, titoli lunghi, immagine sostitutiva piccola, destinazioni e dati della durata.
- Accettazione con distinzione esplicita tra formazione del personale e decisioni mediche e nessuna richiesta di dati sanitari.

### 2.7 Revisione Astra · Studi

- Input 2.6 e schermate complete a 375×812, 768×1024 e 1440×900. File C in lettura.
- [x] Verificare scrivania e lettino, penna e volto senza barra, confronto dei ruoli e lettura della cautela prima dei canali.
- [x] Controllare copy medico, focus, ordine di Tab, percorso alla formazione di Alice e fallback con JS spento e movimento ridotto.
- Accettazione dopo riesame delle correzioni di C con nuove schermate alle tre larghezze.

### 2.8 Dall’aula al lavoro · D

- File esclusivi della riga D. Input `training` e contratti comuni.
- [x] Costruire apertura con lezione, esercizio sul prezzo, domanda da provare al lavoro e criterio di verifica con inserto della prima fila.
- [x] Esporre destinatari, modalità d’aula, costruzione del programma, tempi, qualifica documentata e azione verso la richiesta sul corso.
- [x] Provare riordino del programma, titolo lungo, durata, priorità della sola lezione e limite intrinseco del piccolo inserto.
- Accettazione con percorso utilizzabile da chi commissiona il corso, senza catalogo fittizio o durata presunta.

### 2.9 Revisione Astra · Formazione

- Input 2.8 e schermate complete a 375×812, 768×1024 e 1440×900. File D in lettura.
- [x] Verificare proiezione e gesto, inserto entro 168 / 180 / 224 px, ritmo senza vuoti forzati e gerarchia tra esercizio e programma.
- [x] Provare profilo, azione e navigazione da tastiera anche senza JS e con movimento ridotto, verificando denominazione del master e invito per l’organizzatore.
- Accettazione dopo riesame delle correzioni di D con nuove schermate alle tre larghezze.

## 3. Collaudo dell’intero sito

### 3.1 Artefatto e navigazione · Responsabile qualità

- Input quattro revisioni positive e installazione pulita. File di competenza `tests/integration/**`, `tests/accessibility/**` e `tests/e2e/**`. Correzioni dei moduli ai rispettivi proprietari.
- [x] Eseguire `npm run check`, `npm test`, `npm run build` e `npm run test:e2e` e verificare che la scansione post-build si esegua anche partendo senza `dist/`.
- [x] Eseguire il test bloccante su ogni file e percorso di `dist/`, inclusi HTML, JSON-LD, meta, XML, sitemap, robots, JS minificato, CSS, alias e binari, richiedendo zero email o telefoni in chiaro e zero occorrenze di `mailto:`, `tel:` e `wa.me`.
- [x] Provare con contaminazioni isolate che il controllo intercetti anche numero nazionale, con prefisso, senza più, formattato e compatto, indirizzo modificato dal CMS e schemi scritti con maiuscole diverse.
- [ ] Confrontare in ogni documento il sorgente statico e il DOM dopo lo script, verificando link effettivi, copia, annunci di esito, fallback, chat facoltativa, rottura dopo la chiocciola e assenza di recapiti nei dati strutturati.
- [ ] Percorrere tutte le destinazioni, i quattro vecchi percorsi con e senza slash, i segnalibri v1, la cronologia avanti e indietro, i frammenti locali anche dal menu mobile e i collegamenti di riserva senza JS.
- [ ] Controllare sitemap, robots, canonical, immagini social, favicon, grafo, larghezze reali di ogni candidato, upload esclusi e assenza di richieste esterne o URL di lavoro.
- [ ] Confrontare testo visibile, nomi accessibili, fallback e metadati con il CMS e cercare stringhe italiane residue in componenti, script e CSS.
- [ ] Eseguire verifiche automatiche di accessibilità, heading, ID, link e dati strutturati su tutte le route pertinenti.
- Accettazione con quattro URL indicizzabili, nessuna perdita di recapiti nell’artefatto, nessun link rotto o violazione irrisolta e controlli completati sulla build candidata.

### 3.2 Prova editoriale · Responsabile CMS

- File di competenza `.pages.yml`, `src/content/**` e `src/assets/media/**` solo su ramo di prova. Input fase 2 approvata e accesso Pages CMS. In parallelo con 3.1 e 3.3.
- [ ] Aprire i sei moduli, salvare e riaprire un nome di attività, un titolo SEO, una voce del confronto, un testo accessibile e una lista riordinata con cardinalità diversa.
- [ ] Cambiare entrambi i recapiti con valori di prova, rimuovere chat e promessa di risposta, provare durata specifica e ritorno alla durata comune e verificare propagazione e scansione di produzione.
- [ ] Caricare una foto con nome distinto, cambiare alt, controllare anteprima, percorso logico, srcset e resa nei tre formati e verificare che nessuna chiave sia andata persa.
- [ ] Ripristinare gli originali sul ramo di prova e controllare che dati di collaudo e upload temporanei non arrivino su `main`.
- Accettazione con modifica, salvataggio, riapertura, compilazione, verifica visuale e ripristino documentati.

### 3.3 Approvazione editoriale · Titolare e responsabile contenuti

- Input fonti, fotografie, testi, dati professionali e modalità effettive di trattamento. Intervenire nei soli moduli e media interessati.
- [ ] Confermare con Alice diritti sulle fotografie, recapiti, uso di WhatsApp sul numero indicato, promessa via email, denominazioni dei percorsi formativi e descrizione degli esempi.
- [ ] Chiedere se esistano durate comunicabili per i diversi percorsi e riportare soltanto indicazioni confermate, senza introdurre tempi standard in loro assenza.
- [ ] Completare con la titolare eventuali dati professionali e informativa sulla base di identità, finalità, basi giuridiche, destinatari, trasferimenti e criteri reali di conservazione.
- [ ] Verificare che la titolare conosca i limiti dell’offuscamento rispetto a JavaScript e alla visibilità del repository, ricostruire dopo le correzioni e ripetere i controlli interessati.
- Accettazione con testi e foto approvati e informativa verificata sulla gestione reale dei dati.

### 3.4 Revisione Astra finale

- Input 3.1–3.3, build candidata e rapporti. Intero sito in lettura, correzioni ai proprietari.
- [ ] Confrontare le dodici schermate complete a 375×812, 768×1024 e 1440×900 e le viste di dettaglio di menu, link, focus, azioni, recapiti e fallback con la specifica.
- [ ] Provare anche 320, 390, 820, 1023 e 1024 px, zoom 200%, tastiera, lettore di schermo, colori forzati, movimento ridotto, JS spento, API mancanti e indirizzo email molto lungo.
- [ ] Percorrere i tre casi dalla scelta iniziale fino al contatto e la scorciatoia di chi cerca Alice, verificando su telefono le destinazioni senza inviare messaggi o completare chiamate.
- [ ] Ripetere una modifica editoriale e un upload con ripristino e controllare l’esito della protezione dei recapiti sulla stessa build candidata.
- [ ] Eseguire tre corse Lighthouse mobile per URL canonico, registrare mediane, trasferimento a freddo, font, CSS, JS, LCP, CLS e TBT.
- [ ] Rivedere le correzioni e autorizzare il rilascio solo dopo aver verificato nuovamente tutti i criteri interessati.
- Accettazione Lighthouse con Performance e Best Practices almeno 95, Accessibilità e SEO 100, LCP entro 2,5 s, CLS entro 0,05, TBT entro 150 ms e primo schermo mobile entro 500 KiB.
- Accettazione manuale con WCAG 2.2 AA, bordi e ritagli verificati, nessuna sottolineatura scambiabile per un separatore, prove CMS riuscite e contenuti approvati.

## 4. Deploy GitHub Pages e passaggio al dominio personalizzato

### 4.1 Pubblicazione su GitHub Pages · Responsabile rilascio

- File di competenza `.github/workflows/deploy.yml` e impostazioni Pages di `alice-menta/alice-menta.github.io`. Input 3.4 approvata. Fase sequenziale.
- [x] Configurare GitHub Actions come sorgente in Settings → Pages e predisporre il workflow per push su `main` e avvio manuale limitato al medesimo ramo.
- [x] Configurare checkout, Node fissato, installazione da lockfile, controlli, test, build Astro e caricamento del solo `dist` con le azioni ufficiali di Pages.
- [x] Separare build e deploy con dipendenza esplicita, concorrenza serializzata, ambiente `github-pages`, lettura dei contenuti e permessi `pages: write` e `id-token: write` per il deploy.
- [ ] Pubblicare la versione approvata senza `public/CNAME` e verificare su `https://alice-menta.github.io/` pagine, asset, alias, ancore e recapiti prima di spostare il traffico.
- [ ] Verificare che l’editor operi sul repository corretto e che un aggiornamento editoriale approvato su `main` segua lo stesso workflow.
- Accettazione con build e deploy riusciti, risorse caricate dalla root, canonical e URL social già sul dominio finale, DNS di Google Sites ancora invariato.
- Riferimenti [Astro su GitHub Pages](https://docs.astro.build/en/guides/deploy/github/) e [workflow Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### 4.2 Preparazione del dominio · Titolare

- Ambito di competenza account GitHub proprietario e pannello DNS. Nessun file del sito. Input 4.1 positiva e accesso alla zona `alicementabeautyconsultant.com`.
- [ ] Salvare i record e i TTL attuali, verificare gli eventuali servizi all’apice e mantenere disponibile il vecchio Google Site per il ripristino.
- [ ] Richiedere la verifica del dominio all’account GitHub proprietario e aggiungere nel DNS il TXT con nome e valore esatti forniti da GitHub Pages.
- [ ] Completare la verifica su GitHub e conservare il TXT anche dopo il passaggio.
- Accettazione con dominio verificato, record precedenti documentati e nessuna modifica a posta, SPF, DKIM, DMARC o altre verifiche.
- Riferimento [verifica del dominio su GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).

### 4.3 Cambio di www · Titolare per DNS e impostazioni, responsabile rilascio per il file

- File di competenza `public/CNAME` e adeguamento del controllo in `tests/contracts.test.ts` solo in questo passaggio. Input 4.2, finestra di cambio concordata e deploy di prova verificato.
- [ ] Verificare i valori DNS sulla [documentazione ufficiale](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) al momento dell’intervento.
- [ ] Impostare e salvare `www.alicementabeautyconsultant.com` in Settings → Pages → Custom domain immediatamente prima del cambio DNS.
- [ ] Adeguare il test pre-lancio di `tests/contracts.test.ts` insieme all’aggiunta del file, verificando l’unico contenuto consentito di `public/CNAME` al posto della sua assenza.
- [ ] Rimuovere `SITE_URL` da `.github/workflows/deploy.yml` nello stesso cambio, così canonical, anteprime e sitemap tornano sul dominio definitivo.
- [ ] Aggiungere su `main` il file `public/CNAME` con l’unica riga `www.alicementabeautyconsultant.com` senza protocollo o percorso e controllare che la nuova build lo copi in `dist/CNAME`.
- [ ] Sostituire nel pannello DNS della titolare il CNAME `www` diretto a `ghs.googlehosted.com` con un unico CNAME `www` diretto a `alice-menta.github.io.` senza percorso o protocollo.
- [ ] Controllare che sullo stesso nome `www` non restino destinazioni concorrenti, record A o AAAA incompatibili.
- [ ] Se anche il dominio senza www deve raggiungere il sito ed è libero da altri servizi web, configurare all’apice `@` i quattro record A `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`.
- [ ] Se si abilita anche IPv6 all’apice, allineare gli AAAA a `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` e `2606:50c0:8003::153` senza lasciare destinazioni precedenti in conflitto.
- Accettazione con un solo CNAME diretto su `www`, nessun wildcard aggiunto, modifiche all’apice soltanto se confermate dalla titolare e record estranei al sito intatti.
- Con un workflow Actions personalizzato GitHub ignora il file CNAME per l’associazione. L’impostazione Custom domain resta necessaria.

### 4.4 Verifica del passaggio e ripristino · Responsabile rilascio e titolare

- Ambito di competenza DNS della titolare, impostazioni Pages e versione distribuita. Input 4.3 e copia della zona precedente.
- [ ] Verificare da più resolver il CNAME, il controllo DNS di Pages e il certificato valido per `www` dopo la propagazione.
- [ ] Attivare Enforce HTTPS appena disponibile e controllare il reindirizzamento da HTTP e, se configurato, dall’apice verso `https://www.alicementabeautyconsultant.com/`.
- [ ] Verificare sul dominio definitivo le quattro pagine, i quattro alias storici, il caricamento delle foto, l’anteprima social, i canonical, la sitemap e i collegamenti di contatto.
- [ ] In caso di errore di build ridistribuire l’ultimo artefatto valido e, se il cambio DNS fallisce, far ripristinare alla titolare il CNAME `www` verso `ghs.googlehosted.com` e gli eventuali record apice precedenti prima di scollegare il dominio da Pages.
- [ ] Chiudere il passaggio solo dopo la verifica HTTPS e la conferma della titolare, conservando il riepilogo dei valori di ripristino.
- Accettazione con dominio finale raggiungibile in HTTPS, nessun contenuto misto, nessun traffico web previsto ancora diretto al vecchio sito e pubblicazione futura automatica da `main`.
