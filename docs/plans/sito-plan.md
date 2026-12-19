# Alice Menta · Piano di implementazione del sito

## 1. Fondamenta

### 1.1 Scaffold Astro · Responsabile integrazione

- File di competenza `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `.nvmrc`, `src/env.d.ts` e `README.md`.
- Input [specifica](../design/design-spec.md), [testi](../design/copy.md), [modello](../design/content-model.md) e repository esistente. Prima attività, senza dipendenze.
- [ ] Inizializzare Astro stabile più recente nella cartella corrente preservando documenti, sorgenti e file preesistenti.
- [ ] Fissare nel lockfile le dipendenze e scegliere una versione Node LTS supportata da Astro, uguale in locale e in CI.
- [ ] Configurare TypeScript strict, output statico, base `/`, slash finale e `site` uguale a `https://www.alicementabeautyconsultant.com`.
- [ ] Predisporre i comandi di sviluppo, controllo tipi, test, build e anteprima e aggiungere i due Fontsource variabili, parser YAML, validazione e integrazione sitemap.
- [ ] Escludere dalla sitemap l’alias `/home-page/` e documentare build riproducibile, convenzioni inglesi e separazione tra contenuti italiani e componenti.
- Accettazione con dipendenze riproducibili, controlli avviabili, nessun framework UI, adattatore server, tracker o `public/CNAME`. Solo il responsabile integrazione modifica dipendenze e lockfile.

### 1.2 Revisione Astra dopo lo scaffold

- File in lettura quelli di 1.1. Input configurazione risolta e output dei comandi. Esito nel rapporto di revisione, senza file applicativi aggiuntivi.
- [ ] Verificare che un’installazione pulita riproduca lo scaffold e che i comandi si avviino distinguendo l’assenza temporanea di pagine da veri errori di configurazione.
- [ ] Confermare origine, root, output statico, dipendenze e confini di proprietà prima di avviare i lavori paralleli.
- Accettazione con ogni errore di configurazione corretto dal proprietario e nuova verifica positiva di Astra.

## 2. Contratti e sistema condiviso

### 2.1 Dati e CMS · Responsabile contenuti

- File di competenza `.pages.yml`, `src/content/{site,home,about,services,contact}.yml`, `src/lib/content.ts`, `src/lib/routes.ts` e `tests/content.test.ts`.
- Input 1.2, modello e cinque blocchi di copy. In parallelo con 2.2 e 2.3.
- [ ] Copiare integralmente configurazione e valori iniziali dai documenti, senza riformulare testi o tradurre le chiavi.
- [ ] Leggere i cinque YAML solo in build, validare tipi e cardinalità e restituire errori con nome file e percorso del campo.
- [ ] Centralizzare mappa delle route, frammenti, ordine dei servizi, generazione dei recapiti e controlli URL.
- [ ] Testare campi richiesti vuoti, lista incompleta, dati facoltativi assenti, numeri normalizzati e coerenza tra schema, CMS e file.
- Accettazione con cinque documenti validi, quattro destinazioni stabili anche dopo la modifica di un titolo e nessuna testimonianza visibile all’avvio.

### 2.2 Fotografie e resolver · Responsabile immagini

- File di competenza `src/assets/media/**`, `src/lib/media.ts`, `src/components/Photo.astro` e `tests/media.test.ts`.
- Input 1.2, `_source/images/` in sola lettura, tavola fotografica e contratto `photo`. In parallelo con 2.1 e 2.3.
- [ ] Importare le undici copie previste con nomi inglesi, ritagliare soffitto e barre alle coordinate prescritte e conservare gli originali.
- [ ] Realizzare il resolver ricorsivo per `/media/` con controllo dei percorsi e import di `ImageMetadata` anche per nuovi upload in sottocartelle.
- [ ] Implementare gli slot responsive di `Photo` con rapporti, fuochi, limiti, priorità e varianti ottimizzate di `astro:assets`.
- [ ] Esporre le funzioni di generazione della copertina sociale e dell’icona del sito a partire dalle immagini CMS.
- [ ] Provare immagine sostituita, estensione maiuscola, percorso mancante, percorso esterno, file troppo piccolo per la copertina e dimensioni intrinseche.
- Accettazione con le undici risorse risolte, zero riferimenti runtime a `_source` e interruzione esplicita della build in caso di immagine invalida.

### 2.3 Sistema grafico · Responsabile interfaccia

- File di competenza `src/styles/{tokens,base,layout,motion}.css`, `src/components/{Action,Closing,Icon,IndexRow}.astro` e `src/scripts/moments.ts`.
- Input 1.2 e specifica di colore, tipografia, griglia, stati e movimento. In parallelo con 2.1 e 2.2.
- [ ] Definire i token, i font Latin locali, le scale fluide, i contenitori, gli stili di focus, le liste e i filetti interrotti.
- [ ] Costruire azione, fascia di chiusura, icone decorative e riga di indice con proprietà tipizzate e testi passati dai chiamanti.
- [ ] Implementare ingresso, stati CSS e singolo osservatore per gli accenti di Home e Chi sono, con stato completo a JS assente e movimento ridotto.
- Accettazione con controlli accessibili, nessuna dipendenza di animazione, nessun dato editoriale nel CSS o nei componenti e nessuna sezione nascosta in attesa di uno script.

### 2.4 Layout, navigazione e contatti · Responsabile interfaccia

- File di competenza `src/layouts/SiteLayout.astro`, `src/components/{Header,Footer,ContactLinks}.astro` e `src/scripts/menu.ts`.
- Input 2.1–2.3 e interfaccia di `Head` concordata con 2.5. In parallelo con 2.5.
- [ ] Collegare fogli globali, head, skip link, testata, main, slot e footer in un layout condiviso che riceve la chiave della pagina.
- [ ] Realizzare nav desktop e dialogo mobile con chiusura, focus, stato attivo, ridimensionamento e fallback in flusso senza JS.
- [ ] Esporre varianti dei recapiti per footer e Contatti con nomi, link e nota di risposta interamente da CMS.
- Accettazione con Tab iniziale sul salto, stato del menu annunciato, Esc funzionante, ritorno del focus e assenza di doppia navigazione accessibile.

### 2.5 Metadati e continuità degli URL · Responsabile SEO

- File di competenza `src/components/Head.astro`, `src/lib/metadata.ts`, `src/pages/robots.txt.ts`, `src/pages/home-page/index.astro` e `tests/metadata.test.ts`.
- Input 2.1 e 2.2, URL canonico e mappa della specifica. In parallelo con 2.4.
- [ ] Ricevere la chiave di pagina e generare metadati, canonical, Open Graph, anteprima social e favicon dai dati editoriali e dagli asset ottimizzati.
- [ ] Serializzare in sicurezza la persona e i quattro servizi collegati, limitando i servizi alla pagina dedicata.
- [ ] Produrre robots statico e alias di compatibilità con reindirizzamento HTML, link di riserva CMS, canonical della Home e noindex.
- Accettazione con URL assoluti sul dominio finale anche in anteprima, copertina 1200×630, alias escluso e nessun dato strutturato privo di riscontro.

### 2.6 Integrazione dei contratti · Responsabile integrazione

- File di competenza `tests/contracts.test.ts` e `README.md`. Input 2.1–2.5. Nessuna modifica diretta ai moduli degli altri incaricati.
- [ ] Verificare che layout, head, foto, azioni, recapiti, dati e route abbiano interfacce compatibili e documentare gli import pubblici per i quattro implementatori.
- [ ] Eseguire i controlli condivisi e assegnare le correzioni ai rispettivi proprietari prima di congelare le interfacce.
- Accettazione con test verdi e contratto unico per i lavori di fase 3. Le correzioni condivise tornano al proprietario del modulo e richiedono un nuovo controllo di tutte le pagine coinvolte.

## 3. Pagine indipendenti e revisioni

### 3.1 Home · Responsabile Home

- File di competenza `src/pages/index.astro`, `src/components/home/**`, `src/styles/home.css` e `tests/home.test.ts`.
- Input 2.6, `home`, `services` e tavola fotografica. In parallelo con 3.3, 3.5 e 3.7.
- [ ] Comporre ritratto, esempio della telefonata, tre passaggi, indice collegato ai servizi e chiusura.
- [ ] Attivare il tratto ruggine delle risposte e omettere il blocco testimonianze se non ci sono voci.
- [ ] Testare le quattro ancore, l’azione verso il profilo e il comportamento delle testimonianze con dati isolati dal contenuto pubblico.
- Accettazione con `home-02.jpg` in apertura, nicchie senza condizionatore e nessuna duplicazione editoriale dei titoli dei servizi.

### 3.2 Revisione Astra dopo Home

- File in lettura quelli di 3.1. Input build della Home e specifica. Procede appena pronta 3.1, anche durante lo sviluppo delle altre pagine.
- [ ] Esaminare a 375px / 768px / 1440px la piega, i ricci nel ritratto, la leggibilità delle domande, le righe dell’indice e lo spazio della sezione assente.
- [ ] Controllare con tastiera, JS spento e movimento ridotto la testata, l’ingresso e gli href delle quattro risposte.
- Accettazione con riscontro visivo di Astra dopo ogni correzione e nuove catture a tutte le larghezze interessate.

### 3.3 Chi sono · Responsabile profilo

- File di competenza `src/pages/chi-sono/index.astro`, `src/components/about/**`, `src/styles/about.css` e `tests/about.test.ts`.
- Input 2.6, `about`, `site.role` e tavola fotografica. In parallelo con 3.1, 3.5 e 3.7.
- [ ] Impaginare lezione, presentazione, tre principi, valori, formazione e chiusura verso i servizi.
- [ ] Integrare l’accento tipografico, la figura stretta e la destinazione `#formazione` senza inferire date o qualifiche.
- Accettazione con tre coppie sempre leggibili, cinque valori e cinque tappe iniziali, tutti i testi del percorso aperti e raggiungibili.

### 3.4 Revisione Astra dopo Chi sono

- File in lettura quelli di 3.3. Input build del profilo e `_source/content.md`. Subito dopo 3.3, indipendente dalle altre revisioni.
- [ ] Confrontare a 375px / 768px / 1440px l’inquadratura della lezione, il ritmo dei principi, i limiti della foto verticale e la leggibilità del curriculum.
- [ ] Verificare titoli di studio e certificazioni contro la fonte, navigazione alla formazione, focus e modalità senza movimento.
- Accettazione con immagine mai ingrandita oltre il limite, curriculum fedele e correzioni ricontrollate da Astra.

### 3.5 Servizi · Responsabile servizi

- File di competenza `src/pages/servizi/index.astro`, `src/components/services/**`, `src/styles/services.css` e `tests/services.test.ts`.
- Input 2.6, `services` e mappa dei frammenti. In parallelo con 3.1, 3.3 e 3.7.
- [ ] Costruire apertura con indice, quattro capitoli nelle composizioni prescritte, FAQ native e invito finale.
- [ ] Applicare lo stato di destinazione ai quattro H2 e mantenere il contesto dopo accesso diretto con frammento.
- [ ] Provare elenco modificato, più risposte aperte, immagini piccole, navigazione avanti e indietro e collegamenti ai contatti.
- Accettazione con quattro frammenti univoci e stabili, inserto d’aula entro 224 px e FAQ utilizzabili anche senza JavaScript.

### 3.6 Revisione Astra dopo Servizi

- File in lettura quelli di 3.5. Input build dei servizi e indice previsto in Home. Subito dopo 3.5, indipendente dalle altre revisioni.
- [ ] Esaminare a 375px / 768px / 1440px apertura, varietà dei capitoli, barre eliminate, penna visibile, ritagli e leggibilità delle liste.
- [ ] Verificare i quattro ingressi con hash, il focus, gli stati aperti e chiusi delle FAQ e l’assenza di suggerimenti di prestazioni mediche offerte da Alice.
- Accettazione con contenuto e ordine identici all’indice CMS e correzioni ricontrollate da Astra.

### 3.7 Contatti · Responsabile contatti

- File di competenza `src/pages/contatti/index.astro`, `src/components/contact/**`, `src/styles/contact.css` e `tests/contact.test.ts`.
- Input 2.6, `contact`, `site.channels` e componente dei recapiti. In parallelo con 3.1, 3.3 e 3.5.
- [ ] Comporre invito, email, promessa limitata alla posta, telefono, WhatsApp e conversazione al tavolo.
- [ ] Integrare il filetto interattivo, la sezione `#privacy`, il link al fornitore e il recapito per i diritti.
- [ ] Controllare i tre href e impedire caricamenti di terze parti prima dell’attivazione volontaria.
- Accettazione con `mailto:alicementa81@gmail.com`, `tel:+393473096150` e `https://wa.me/393473096150` generati dai dati, senza form o invio automatico.

### 3.8 Revisione Astra dopo Contatti

- File in lettura quelli di 3.7. Input build dei contatti e dati pubblicati nella fonte. Subito dopo 3.7, indipendente dalle altre revisioni.
- [ ] Esaminare a 375px / 768px / 1440px le due interlocutrici, l’assenza di bande e barra, il ritorno a capo dell’email e l’ordine dei recapiti.
- [ ] Verificare da tastiera e su telefono le destinazioni senza completare chiamate o inviare messaggi e raggiungere la privacy dal footer.
- Accettazione con recapiti selezionabili, focus evidente, nessuna scadenza attribuita a WhatsApp e correzioni ricontrollate da Astra.

## 4. Integrazione e collaudo

### 4.1 Verifiche dell’intero sito · Responsabile qualità

- File di competenza `tests/integration/**` e `tests/accessibility/**`. Input quattro revisioni positive e build da installazione pulita. In parallelo con 4.2 e 4.3.
- [ ] Percorrere tutti i link interni con hash e slash, l’alias storico, la sitemap, robots, le immagini responsive e le anteprime social.
- [ ] Verificare che `dist` contenga solo risorse pubbliche e che nessun collegamento serva per errore asset da `/media`, `/src` o `_source`.
- [ ] Confrontare il testo visibile e accessibile con i dati e cercare stringhe italiane residue nei template, negli script e nel contenuto generato via CSS.
- [ ] Eseguire test automatici per accessibilità, dati strutturati e regressioni dei link su tutti gli URL.
- Accettazione con quattro URL indicizzabili, zero riferimenti rotti, zero violazioni automatiche non risolte e nessuna dipendenza esterna durante la visita.

### 4.2 Prova editoriale · Responsabile CMS

- File di competenza `.pages.yml`, `src/content/**` e `src/assets/media/**` solo su ramo di prova dedicato. Input accesso Pages CMS e copia completa del sito revisionato. In parallelo con 4.1 e 4.3.
- [ ] Aprire il repository e il ramo di prova in Pages CMS, controllare la validazione della configurazione e aprire tutti e cinque i moduli.
- [ ] Cambiare una voce di navigazione, un titolo SEO, un titolo servizio, una FAQ, il numero e l’ordine di una lista, poi salvare e riaprire.
- [ ] Caricare una foto nuova con un nome distinto, selezionarla, aggiornare il testo alternativo, salvare e verificare anteprima, percorso nel file e build del ramo.
- [ ] Verificare nel sito generato il nuovo srcset, la propagazione dei campi condivisi, l’integrità delle altre chiavi e la scomparsa della sezione facoltativa svuotata.
- [ ] Ripristinare i dati iniziali sul ramo di prova e controllare che le modifiche di collaudo non arrivino su `main`.
- Accettazione con prova reale di lettura, modifica, salvataggio, riapertura, ottimizzazione e ripristino. Errori di schema o resolver tornano ai proprietari di 2.1 e 2.2.

### 4.3 Verifica editoriale prima della pubblicazione · Titolare e responsabile contenuti

- File di competenza `src/content/site.yml`, `src/content/contact.yml` e altri file editoriali per sole correzioni approvate. Input testi, fotografie, informativa e dati reali della titolare. In parallelo con 4.1 e 4.2.
- [ ] Confermare possibilità di pubblicazione delle fotografie, recapito WhatsApp, promessa di risposta via email e denominazioni dei percorsi.
- [ ] Verificare con la titolare eventuali dati professionali da esporre e completare la nota in base a identità del titolare, finalità, basi giuridiche, destinatari, eventuali trasferimenti e criteri reali di conservazione.
- [ ] Applicare solo informazioni confermate, ricostruire il sito e ripetere i controlli sulle parti cambiate.
- Accettazione con approvazione dei contenuti da parte della titolare e nessun dato inventato. La nota iniziale descrive le funzionalità tecniche e non certifica la conformità dell’attività.

### 4.4 Revisione Astra finale

- File in lettura intero sito e rapporti 4.1–4.3. Input build candidata alla pubblicazione. Proprietari dei file responsabili delle correzioni.
- [ ] Rivedere ogni pagina a 375px / 768px / 1440px con altezze 812 / 1024 / 900, confrontando bordi, piega, ritmo, tipografia, foto, focus e CTA con la specifica.
- [ ] Provare inoltre 320, 390, 820 e 1024 px, zoom al 200%, tastiera, lettore di schermo, riduzione movimento, contrasto elevato e JavaScript disattivato.
- [ ] Eseguire tre corse Lighthouse mobile per ciascuna pagina della build di produzione, annotare le mediane e misurare trasferimento, font, LCP, CLS e TBT.
- [ ] Ripercorrere il round-trip CMS sul ramo di prova con un titolo e un upload, verificando modifica, riapertura, build, risultato e ripristino.
- [ ] Controllare insieme i quattro percorsi dalla domanda in Home al capitolo corretto e da lì ai recapiti, oltre a canonical, metadati e richieste di rete.
- [ ] Riesaminare le correzioni e autorizzare il rilascio solo dopo aver verificato nuovamente tutti i criteri interessati.
- Accettazione Lighthouse con Performance e Best Practices almeno 95, Accessibilità e SEO 100, LCP entro 2,5 s, CLS entro 0,05, TBT entro 150 ms e primo schermo mobile entro 500 KiB.
- Accettazione manuale con WCAG 2.2 AA, nessuna sovrapposizione, barre fotografiche o collegamenti errati, test CMS riuscito e contenuti approvati.

## 5. Deploy GitHub Pages e passaggio al dominio personalizzato

### 5.1 Pubblicazione su GitHub Pages · Responsabile rilascio

- File di competenza `.github/workflows/deploy.yml` e impostazioni Pages di `alice-menta/alice-menta.github.io`. Input 4.4 approvata. Fase sequenziale.
- [ ] Configurare GitHub Actions come sorgente in Settings → Pages e predisporre il workflow per push su `main` e avvio manuale limitato al medesimo ramo.
- [ ] Configurare checkout, Node fissato, installazione da lockfile, controlli, test, build Astro e caricamento del solo `dist` con le azioni ufficiali di Pages.
- [ ] Separare build e deploy con dipendenza esplicita, concorrenza serializzata, ambiente `github-pages`, lettura dei contenuti e permessi `pages: write` e `id-token: write` per il deploy.
- [ ] Pubblicare la versione approvata senza `public/CNAME` e verificare su `https://alice-menta.github.io/` pagine, asset, alias, ancore e recapiti prima di spostare il traffico.
- [ ] Verificare che l’editor operi sul repository corretto e che un aggiornamento editoriale approvato su `main` segua lo stesso workflow.
- Accettazione con build e deploy riusciti, risorse caricate dalla root, canonical e URL social già sul dominio finale, DNS di Google Sites ancora invariato.
- Riferimenti [Astro su GitHub Pages](https://docs.astro.build/en/guides/deploy/github/) e [workflow Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### 5.2 Preparazione del dominio · Titolare

- Ambito di competenza account GitHub proprietario e pannello DNS. Nessun file del sito. Input 5.1 positiva e accesso alla zona `alicementabeautyconsultant.com`.
- [ ] Salvare i record e i TTL attuali, verificare gli eventuali servizi all’apice e mantenere disponibile il vecchio Google Site per il ripristino.
- [ ] Richiedere la verifica del dominio all’account GitHub proprietario e aggiungere nel DNS il TXT con nome e valore esatti forniti da GitHub Pages.
- [ ] Completare la verifica su GitHub e conservare il TXT anche dopo il passaggio.
- Accettazione con dominio verificato, record precedenti documentati e nessuna modifica a posta, SPF, DKIM, DMARC o altre verifiche.
- Riferimento [verifica del dominio su GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).

### 5.3 Cambio di www · Titolare per DNS e impostazioni, responsabile rilascio per il file

- File di competenza `public/CNAME` solo in questo passaggio. Input 5.2, finestra di cambio concordata e deploy di prova verificato.
- [ ] Verificare i valori DNS sulla [documentazione ufficiale](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) al momento dell’intervento.
- [ ] Impostare e salvare `www.alicementabeautyconsultant.com` in Settings → Pages → Custom domain immediatamente prima del cambio DNS.
- [ ] Aggiungere su `main` il file `public/CNAME` con l’unica riga `www.alicementabeautyconsultant.com` senza protocollo o percorso e controllare che la nuova build lo copi in `dist/CNAME`.
- [ ] Sostituire nel pannello DNS della titolare il CNAME `www` diretto a `ghs.googlehosted.com` con un unico CNAME `www` diretto a `alice-menta.github.io.` senza percorso o protocollo.
- [ ] Controllare che sullo stesso nome `www` non restino destinazioni concorrenti, record A o AAAA incompatibili.
- [ ] Se anche il dominio senza www deve raggiungere il sito ed è libero da altri servizi web, configurare all’apice `@` i quattro record A `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`.
- [ ] Se si abilita anche IPv6 all’apice, allineare gli AAAA a `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` e `2606:50c0:8003::153` senza lasciare destinazioni precedenti in conflitto.
- Accettazione con un solo CNAME diretto su `www`, nessun wildcard aggiunto, modifiche all’apice soltanto se confermate dalla titolare e record estranei al sito intatti.
- Con un workflow Actions personalizzato GitHub ignora il file CNAME per l’associazione. L’impostazione Custom domain resta necessaria.

### 5.4 Verifica del passaggio e ripristino · Responsabile rilascio e titolare

- Ambito di competenza DNS della titolare, impostazioni Pages e versione distribuita. Input 5.3 e copia della zona precedente.
- [ ] Verificare da più resolver il CNAME, il controllo DNS di Pages e il certificato valido per `www` dopo la propagazione.
- [ ] Attivare Enforce HTTPS appena disponibile e controllare il reindirizzamento da HTTP e, se configurato, dall’apice verso `https://www.alicementabeautyconsultant.com/`.
- [ ] Verificare sul dominio definitivo le quattro pagine, il vecchio percorso Home, il caricamento delle foto, l’anteprima social, i canonical, la sitemap e i collegamenti di contatto.
- [ ] In caso di errore di build ridistribuire l’ultimo artefatto valido e, se il cambio DNS fallisce, far ripristinare alla titolare il CNAME `www` verso `ghs.googlehosted.com` e gli eventuali record apice precedenti prima di scollegare il dominio da Pages.
- [ ] Chiudere il passaggio solo dopo la verifica HTTPS e la conferma della titolare, conservando il riepilogo dei valori di ripristino.
- Accettazione con dominio finale raggiungibile in HTTPS, nessun contenuto misto, nessun traffico web previsto ancora diretto al vecchio sito e pubblicazione futura automatica da `main`.
