# Alice Menta · Specifica di progetto v2

## Il passaggio di mano

Un’estetista saluta una cliente ancora incerta. Al banco, chi la accoglie le chiede se ha già deciso o le propone di controllare insieme gli orari? In studio una domanda torna al medico. In aula una frase imparata la mattina deve servire al lavoro il giorno dopo. Sono questi i passaggi in cui si vede il mestiere di Alice. Il sito ne mette uno nelle mani del lettore, gli fa provare una scelta e gli lascia una domanda con cui valutarla.

**Scelta rispetto alla v1.** Abbandono *A due voci* come impianto. L’intervista dava ritmo alla lettura, ma per arrivare al proprio caso bisognava riconoscersi in un nome di servizio e cercare altrove esperienza e recapiti. Qui il primo gesto è scegliere il proprio ambiente. La singola pagina contiene esempio, modo di lavorare, tempi, ragione per fidarsi e un invito pertinente. Tengo la carta e il calcare degli interni, la ruggine della giacca in aula e la coppia Newsreader e DM Sans. Sono riconoscibili nelle foto, leggibili e già ottimizzati. Cambio la gerarchia. Il corsivo spetta alla domanda che il lettore porta con sé, il colore pieno all’azione, lo spazio bianco ai passaggi tra persone. Sparisce il filetto che in v1 si confondeva con i link.

Servizio professionale, `data-type="service"`, meta `page-type=service` e `site-kind=other`. Fotografie originali, composizioni piane, margini uguali e una decisione per scena. Nessun materiale di repertorio, cornice da dispositivo, carosello, filtro, diagramma, gradiente, ombra, testo sulle foto o didascalia. La densità segue la lettura. Su schermi bassi e con testi CMS estesi la pagina cresce. I fatti vengono da `_source/content.md` e dalle scelte già documentate in v1. Gli esempi sono ipotetici. Nessuna cifra di rendimento, prestazione sanitaria, durata, tariffa, referenza o presenza geografica dedotta.

## Architettura e percorsi

Quattro URL indicizzabili in una struttura a un solo livello. La radice è una scelta e una guida trasversale. Le altre tre sono risposte autonome, condivisibili anche senza passare dalla radice. Documento dei testi in [copy.md](copy.md), tipi e configurazione in [content-model.md](content-model.md). Le chiavi dopo il nome del documento sono ID redazionali. Gli slug italiani fanno parte del contenuto pubblico, mentre file, commenti e identificativi tecnici sono in inglese.

| Chiave e URL | Prima decisione | Risposta e criterio osservabile |
| --- | --- | --- |
| `guide` · `/` | Qual è il mio ambiente? Oppure conosco già Alice. | Tre ingressi subito, confronto operativo, esperienza e formazione raggiungibili direttamente. |
| `center` · `/centri-estetici/` | Come seguire una proposta che resta aperta? | Dalla cabina al banco. Il team confronta il valore delle proposte con quello dei percorsi acquistati e indaga le ragioni delle esitazioni. |
| `clinic` · `/studi-medici/` | Come coordinare medico e personale? | Dalla visita alla reception. Il paziente sa a chi riportare un dubbio clinico e chi si occupa del calendario. |
| `training` · `/societa-di-formazione/` | Che cosa saprà fare chi torna in cabina o al banco? | Dal programma alla prova. Ogni partecipante può formulare una domanda utile al proprio ruolo. |

**Unica azione primaria** `site.action`, inizialmente «Contatta Alice», verso `#parliamone` della pagina corrente. Sempre visibile nella testata in flusso, anche a menu chiuso. Ricompare dopo il confronto in guida e dopo le modalità nei percorsi. Nessuna seconda azione piena nello stesso gruppo. Nel punto di arrivo il visitatore trova un suggerimento specifico su cosa raccontare, l’email per prima e poi le altre modalità. Nessun modulo, prenotazione simulata o testo inviato automaticamente.

**Strade brevi.** Chi arriva su raccomandazione sceglie `/#alice` dalla testata, può leggere `/#formazione` o passare subito ai recapiti. Chi deve scegliere tra un corso e un affiancamento va a `/#come-lavoro`. Chi arriva da un motore di ricerca trova sul percorso tutto ciò che serve a decidere, anche la durata, e può cambiare ambiente dal footer. Nessun filtro client, quiz, scheda nascosta o scelta salvata.

| Destinazioni pubbliche stabili | Uso |
| --- | --- |
| `/#percorsi`, `/#come-lavoro`, `/#alice`, `/#formazione`, `/#privacy` | Selettore, confronto, profilo, curriculum, informativa |
| `/#consulenza`, `/#aula`, `/#affiancamento`, `/#studi-medici` | Righe del confronto da `guide.method` nell’ordine `consulting`, `classroom`, `onsite`, `medical` |
| `#esempio`, `#lavoro` | Scena e modalità di ciascuna delle tre pagine di destinazione |
| `#top`, `#main`, `#parliamone` | Inizio, contenuto e recapiti locali su tutte le pagine canoniche |

**Compatibilità.** Da un’unica mappa generare con Astro quattro file indice statici, senza router né dipendenza da regole server. Il canonical è assoluto e senza hash sulla radice. Titolo da `guide.seo.title`, `noindex,follow`, refresh HTML immediato alla destinazione relativa alla root e link di riserva visibile con lo stesso href. Il link ha gli stessi stati di ogni link testuale. Nessun altro contenuto, script di contatto, grafo o voce sitemap. Non promettere redirect HTTP. Verificare anche la normalizzazione senza slash su Pages.

| Alias | Destinazione anche senza JS | Testo link |
| --- | --- | --- |
| `/home-page/` | `/` | `site.ui.returnHome` |
| `/chi-sono/` | `/#alice` | `site.nav.profile` |
| `/servizi/` | `/#come-lavoro` | `site.nav.method` |
| `/contatti/` | `/#parliamone` | `site.action` |

Per i segnalibri v1, prima del refresh un piccolo script inline confronta pathname e hash con una lista chiusa. Da `/servizi/` inoltrare i quattro hash del confronto, da `/chi-sono/#formazione` a `/#formazione` e da `/contatti/#privacy` a `/#privacy` con `location.replace`. Solo costanti della mappa, mai riflettere input libero. Senza JS o con hash ignoto vale la destinazione base in tabella. Verificare che il refresh successivo non prevalga, Back non rimandi in ciclo e la pagina di destinazione offra anche il percorso ai contenuti più specifici.

## Fondamenta e confini

Astro statico, TypeScript strict, `site` invariato a `https://www.alicementabeautyconsultant.com`, base `/` e slash finale, GitHub Pages tramite Actions esistente. Nessun framework UI, servizio di invio, tracker, SDK CMS o chiamata remota al caricamento. JavaScript vanilla circoscritto alle interazioni indicate.

| Decisione | Ambito e conseguenza |
| --- | --- |
| **KEEP · conservare** | Toolchain, lockfile, workflow, parser YAML con cache ed errori puntuali, resolver ricorsivo, `Photo` con `Picture`, generazione favicon e cover, pulizia `dist-media.ts`, font locali, griglia, `Icon` con attributi inoltrati, dialogo nativo, osservatore e test con Astro Container, Vitest e Chrome di `tests/e2e/chrome.mjs`. Sono già verificabili con sostituzioni CMS e browser reale. |
| **ADAPT · adattare** | Schemi, loader e `.pages.yml` ai sei file. Mappe di `routes.ts`, slot, priorità, `sizes` e fonte social, `Head` e `metadata.ts` ai nuovi URL e al grafo minimo. `SiteLayout`, `Header`, `Footer`, `Action`, `menu.ts`, `moments.ts` e quattro CSS globali ai nuovi percorsi, focus e stati. Adattare l’alias, il filtro sitemap e le prove comportamentali. Rendere obbligatoria la verifica dell’artefatto finito. |
| **REWRITE · riscrivere** | Composizioni e test delle pagine, vecchi gruppi Home, profilo, servizi e contatti, `IndexRow`, `Closing`, CSS di pagina e regole orizzontali. Sostituire `getContactHrefs`, `ContactLinks` e l’email della nota privacy con un solo punto di resa locale e un collegamento interno. Eliminare i vecchi contratti pubblici senza mantenere copie parallele nelle route storiche. |

## Sistema visivo

### Token

Tutti i colori sono opachi. Su carta, calcare e fondo marchio il contrasto minimo dei testi sotto indicati è rispettivamente 6,24, 5,49 e 6,17 a 1. Soglia di progetto 4,5 a 1 per testo e 3 a 1 per segni funzionali e focus.

| Token | Valore | Uso |
| --- | --- | --- |
| `paper` | `#F8F5F0` | Corpo pagina, testo sull’azione |
| `stone` | `#EEE6DC` | Scena, confronto e zona recapiti quando adiacenti alla carta |
| `brand-surface` | `#F4F4F4` | Testata in continuità con il JPEG del marchio e fondo icona |
| `ink` | `#25211F` | Titoli e corpo |
| `muted` | `#5E554F` | Ruoli e note |
| `rust` | `#A03919` | Azione, testo dei link, accento tipografico e focus |
| `rust-deep` | `#7E2B13` | Hover, pressione e testo in evidenza su calcare |

Ritirare `rule`. Una sola famiglia di controlli, raggio 4 px. Foto a spigolo vivo. Spazi in rem equivalenti a 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 e 120 px. Tra paragrafi 12 / 16 / 16, dal titolo al corpo 16 / 24 / 24, all’azione 24 / 32 / 32. Tutte le terne da qui in avanti seguono **375 / 768 / 1440**.

| Token tipografico | Famiglia e peso | px di riferimento | Interlinea e tracking in em |
| --- | --- | --- | --- |
| H1 | Newsreader 450 | 40 / 52 / 68 | 1,04 · −0,035 |
| H2 | Newsreader 450 | 34 / 42 / 52 | 1,09 · −0,025 |
| Passaggio, termini `first` e `next` | Newsreader 450 | 32 / 40 / 56 | 1,08 · −0,025 |
| Verifica e principio | Newsreader corsivo 400 | 25 / 30 / 36 | 1,2 · −0,012 |
| Dato di contatto | Newsreader 450 | 30 / 32 / 36 | 1,2 · 0 |
| H3 ordinario e scelta dell’attività | DM Sans 600 | 19 / 21 / 23 | 1,28 · −0,015 |
| Apertura | DM Sans 400 | 18 / 19 / 21 | 1,5 · −0,01 |
| Corpo, liste | DM Sans 400 | 16 / 17 / 18 | 1,58 · 0 |
| Link di servizio e comandi | DM Sans 600 | 16 / 16 / 16 | 1,35 · 0 |
| Etichette e note | DM Sans 500 | 14 / 14 / 15 | 1,5 · 0,015 |

Conservare i due variabili Latin tondi e il vero corsivo locale 400. `font-display: swap`, niente sintesi, Georgia e Arial di riserva. Verificare accenti, apostrofo curvo e ®. Interpolazione lineare con `clamp` tra le tre misure in rem su base 16 e H1 fino a 36 a 320. H1 entro 19ch, H2 26ch, corpo 62ch, apertura 46ch. Bilanciare titoli e pulsanti lunghi, allineare a sinistra la prosa. Nessun a capo nel dato CMS, ellissi o altezza bloccata. Italiano sillababile solo nella prosa.

### Misure e ritmo

| Vista | Griglia centrata | Altezza minima testata | Respiro verticale ordinario per lato |
| --- | --- | --- | --- |
| 375×812, sotto 768 | 4 colonne di costruzione, margini 20 e canali 12, utile 335. Sotto 360 margini 16 | 72 | 56 |
| 768×1024, fino a 1023 | 8 colonne, margini 40 e canali 20, utile 688 | 80 | 72 |
| 1440×900, da 1024 | 12 colonne, `min(100% - 128px, 1248px)`, canali 24, bordi a 96 e 1344 | 96 | 96 |

Comporre il primo schermo con sola apertura e testata. A 1440×900 centrare il contenuto in almeno 804 px residui, calcolo fluido `min(100svh, 900px)` meno la testata. Sotto 1024 far precedere il testo alla foto, con 24 / 32 px tra i due e prima azione già nella testata. Nessun taglio per far entrare una sezione. A telefono privilegiare le tre scelte rispetto alla foto. I capitoli maggiori sono composizioni da uno schermo di riferimento, con altezza naturale se il contenuto è breve. Evitare i 200 px vuoti della vecchia aula. Niente scroll obbligato, allineamenti sfalsati o nuovi bordi fuori griglia.

## Componenti e stati

**Regola globale link e separatori.** La sola linea orizzontale sotto una parola è la sottolineatura di un collegamento. Tutti i link testuali, compresi quelli di navigazione, alias, privacy, recapiti, footer e salto, sono ruggine con `text-decoration-line: underline` sul solo span del testo, spessore 2 px, offset 0,18 em, `skip-ink: auto`. Segue ciascuna riga, anche dopo un ritorno a capo. Una freccia SVG decorativa da 20 px, separata di 8 px e non comprimibile, indica avanti, giù, su o uscita secondo destinazione. Mai bordo sotto un link, pseudo-elemento lineare, tratto sull’intera larghezza, sottolineatura di un titolo o filetto di destinazione. Logo immagine e azione piena sono le sole eccezioni alla sottolineatura. Visitato uguale al normale. Hover e focus portano a ruggine scuro e 3 px senza reflow. Il focus aggiunge sempre il contorno.

**Dividere con spazio e superficie.** Zero filetti orizzontali in tutto il sito, inclusi testata, menu, liste, alias e footer. Rimuovere `hr` decorativi, `.split-rule`, `.rule`, accenti animati e residui negli stili scoped. Gruppi indipendenti distano almeno 32 px. Se cambia argomento, usare carta contro calcare o 48 px di respiro. Il focus rettangolare e il bordo chiuso dei comandi non sono divisori. Verificare in scala di grigi, con puntatore fermo, senza CSS personalizzato del browser, con colori forzati e con link su due righe. In colori forzati usare LinkText, ButtonText, Canvas e Highlight, conservando forme e sottolineature.

**Testata.** Marchio intero verso `/` con alt e `ui.returnHome` nascosto visivamente. Poi `nav.contexts`, `nav.method` e `nav.profile` con href alla radice e relativi frammenti, infine l’azione locale. A 1440 distanze 32, a 768 minimo 12 con ritorno naturale se serve. Sotto 768 logo, azione compatta e comando menu con `ui.open` e icona. A 320 o con testi lunghi la riga cresce o va a capo. Nessuna barra fissa. Il dialogo mobile contiene le tre voci e ripete l’azione perché il resto della pagina è inerte. Titolo accessibile `ui.primary`, chiusura `ui.close`, focus iniziale sulla chiusura, Tab confinato, Esc ripristina comando e scroll. Chiudere anche al passaggio desktop. Su scelta di un frammento locale evitare che il ripristino del focus al toggle scavalchi l’ancora, verificare anche la seconda scelta dello stesso hash. Senza JS, dialogo o `matchMedia` lasciare le voci in flusso e il comando nascosto. Esporlo solo dopo aver installato i listener. Nessun `aria-current=page` su tre hash della stessa pagina.

**Azione e comandi.** `Action` come link pieno con fondo ruggine, testo carta e freccia giù, minimo 52 px, padding 16×24, piena larghezza mobile fuori testata. Versione compatta minimo 44 px e padding laterale 12. Hover scuro, pressione e focus distinguibili. Per menu e copia, `button type=button` con perimetro chiuso da 2 px, fondo della superficie, testo ink, hover con bordo e testo ruggine scuro. Tutti i controlli autonomi almeno 44×44, distanza libera minima 8 px. Nessun controllo annidato, nessun link su foto di contenuto. Solo SVG funzionali `aria-hidden` con `currentColor` e attributi di scope inoltrati.

**Footer.** Carta, padding 40 / 48 / 64. Nome, ruolo e `legalLine` se presente, nav `ui.secondary` con le tre attività, poi privacy e `ui.back` verso `#top`. A 375 una colonna, a 768 identità e attività 4+4 con utilità sotto, a 1440 colonne 1–4, 5–8 e 9–12. La pagina corrente nell’elenco ha `aria-current=page`, grassetto e fondo calcare oltre alla sottolineatura. Nessuna replica di email o telefono.

## Composizione delle pagine

Le colonne sono inclusive. La prima colonna di misura indica anche l’ordine DOM. Ogni blocco di lettura mantiene lo stesso ordine quando si affianca alla fotografia. H1 unico nell’apertura, H2 a ogni cambio di argomento, H3 per i passaggi e le voci interne. Tutti i blocchi della tabella si leggono per intero senza dover espandere una risposta.

### Guida · `/`

| Sezione | 375 | 768 | 1440 |
| --- | --- | --- | --- |
| `guide.hero` · carta | H1, intro, `#percorsi` con domanda e tre link verticali da almeno 48 px, poi conversazione. Padding iniziale 24. | Titolo e intro su 8. Domanda e scelte sotto, su due righe se necessario. Foto intera centrata entro 612. | Titolo, intro e domanda su 1–6. Scelte verticali sotto la domanda. Conversazione su 7–12 centrata rispetto al gruppo, con Alice rivolta alla scelta. |
| `#come-lavoro` · calcare | H2, intro, quattro coppie con H3 e testo, `timing` e azione. 32 fra le coppie. | H2 e intro a tutta larghezza, poi per ciascuna coppia titolo 1–3 e testo 4–8. Durata e azione sotto. | H2, intro e azione nella colonna 1–5, confronto e durata 7–12. Tenere l’azione per ultima nel DOM e in basso a sinistra tramite griglia. |
| `#alice` · carta | Nome e ruolo, H2, intro, ritratto, testo, principio in corsivo e link alla formazione. | Ritratto panoramico dopo l’intro su 8, testo e principio sotto. | Nome, ruolo, H2, intro, testo, principio e link 1–6. Ritratto verticale 7–12. |
| `#formazione` · carta | H2 e tappe aperte in ordine, H3 e paragrafo per tappa. | Titolo 1–3, elenco 4–8. | Titolo 1–4, elenco 5–12 con misura di testo limitata. Lasciare 48 px dal profilo e ridurre il padding adiacente. |
| `#parliamone` · calcare | Blocco comune con `guide.prompt`. | Come sotto. | Come sotto. |
| `#privacy` · carta | H2, `contact.privacy.items` aperti, link al fornitore e link ai recapiti locali, poi footer. | H2 1–3, articoli e link 4–8. | H2 1–4, articoli e link 5–12. Link esterno `rel=noreferrer` senza anteprima. |

La domanda `hero.question` denomina una `nav` di scelta con lista non numerata e tre link `label` in ordine. Allineare i tre nomi allo stesso margine e le frecce a una seconda verticale comune. Le sottolineature seguono le diverse lunghezze dei nomi. Al primo sguardo si devono distinguere tre destinazioni e un solo pulsante pieno. Un solo bersaglio per voce. I quattro titoli del confronto sono contenuto statico con hash, senza freccia. Primo momento tipografico sui termini del confronto, secondo sul principio del profilo.

### Percorsi autonomi

In ciascuna apertura mostrare `label` come riferimento di settore, H1, `intro`, `aim` e foto. `#esempio` apre con `ui.exampleLabel`, H2 e premessa. Una lista ordinata di due passaggi ha titoli grandi `first.title` e `next.title`, ciascuno con il proprio testo. `ui.checkLabel` precede `check` in corsivo. È un esercizio proposto e non una citazione. `#lavoro` mostra H2, elenco di `work.items` con H3, durata esplicita, link `ui.methodLink`, `trust` firmato con `site.name` e `site.role`, link `ui.profileLink` e azione. Durata e fiducia restano visibili anche entrando direttamente. Ritmo specifico nelle tre pagine seguenti.

### Centri estetici · `/centri-estetici/`

| Sezione | 375 | 768 | 1440 |
| --- | --- | --- | --- |
| `center.hero` · carta | Testo e arco 4:3. | Testo su 8 e arco panoramico sotto. | Testo 1–6, arco alto 8–12. Lasciare libero il passaggio centrale. |
| `center.example` · calcare | Premessa, banco, primo gesto, secondo gesto, verifica. | Premessa su 8, banco 1–3 e coppia verticale 4–8, verifica su 8. | Premessa 1–5 e coppia 7–12. Foto sotto la premessa su 1–5, verifica sotto il secondo gesto a destra. Foto e lista sono elementi fratelli. |
| `center.work` · carta | Elenco verticale, durata, confronto, firma, link e azione. | H2 su 8, voci 3+5, poi durata e firma impilate. | H2 su 1–8. Per ogni voce allineare H3 1–4 e testo 5–12 sulla prima linea di base. Durata e confronto 1–5, firma, profilo e azione 7–12. |
| `#parliamone` · calcare | `center.prompt` e recapiti. | Blocco comune. | Blocco comune. |

### Studi medici e cliniche · `/studi-medici/`

| Sezione | 375 | 768 | 1440 |
| --- | --- | --- | --- |
| `clinic.hero` · carta | Testo e studio quadrato intero. | Testo su 8, studio centrato entro 416 px. | Testo 1–7, studio allineato al bordo destro su 9–12. Non stirarlo. |
| `clinic.example` · calcare | Premessa, due ruoli, verifica e foto di ascolto. | Premessa su 8, passaggi in 4+4. Verifica 1–4, foto 5–8. | Premessa 1–7, due passaggi sulla stessa linea di base in 6+6. Sotto, domanda 1–7 e foto 9–12 con penna visibile. |
| `clinic.work` · carta | Attività, durata, confronto e responsabilità di Alice prima del link e dell’azione. | H2 su 8, attività in sequenza su 1–5, durata e confronto 6–8, firma e azione sotto. | H2 e attività 1–6, durata e confronto 8–12. La distinzione tra formazione e competenza medica chiude a tutta larghezza con firma, profilo e azione. |
| `#parliamone` · calcare | `clinic.prompt` e cautela prima dei link. | Blocco comune. | Blocco comune. |

### Società di formazione · `/societa-di-formazione/`

| Sezione | 375 | 768 | 1440 |
| --- | --- | --- | --- |
| `training.hero` · carta | Testo, poi lezione quadrata. | Testo su 8 e lezione centrata fino a 520 px. | Testo 1–6, proiezione intera 7–12. |
| `training.example` · calcare | Premessa, prima fila come piccolo inserto, due passaggi, verifica. | Titolo e inserto su 1–3, premessa e passaggi su 4–8, verifica su 8. | Titolo, premessa e inserto 1–4. Passaggi verticali 6–12. Domanda conclusiva sotto su 1–10. Nessun vuoto imposto all’inserto. |
| `training.work` · carta | Programma, durata, confronto, qualifica, link e azione. | Titolo e programma su 8, durata e firma sotto in 4+4. | H2 1–4, programma ordinato 5–12. Sotto, durata e confronto 1–5, qualifica, profilo e azione 7–12. |
| `#parliamone` · calcare | `training.prompt` e recapiti. | Blocco comune. | Blocco comune. |

**Recapiti comuni.** A 375 H2, `prompt` della pagina, `contact.caution`, poi posta, eventuale risposta, telefono e chat facoltativa, comandi di copia accanto al proprio gruppo su riga autonoma. Spazio 32 tra canali. A 768 introduzione su 8, email e telefono impilati su 8, copia accanto se resta spazio, chat dopo. A 1440 introduzione 1–5, canali 7–12 e pulsanti di copia sotto i valori. Mai comprimere la freccia o ridurre il corpo dell’indirizzo per fare posto a un pulsante. Nessuna foto tra invito e valori. Il footer segue subito, salvo la nota privacy in guida.

## Fotografie

Dopo la verifica dei tredici originali, usare nove copie già presenti in `src/assets/media`. La conversazione è l’apertura della guida perché la mano di Alice e la persona vista di spalle mostrano un incontro. Il ritratto serve a riconoscerla nel profilo e nelle anteprime. I due ambienti distinguono centro e studio, la proiezione documenta il lavoro d’aula. Rapporti larghezza/altezza e posizioni `x% y%` per `cover`. Intera significa `contain` al rapporto intrinseco. Limiti in pixel CSS sempre entro griglia e dimensioni effettive della sorgente.

| Originale → slot e copia JPG | 375 / 768 / 1440 | Controllo visivo |
| --- | --- | --- |
| `logo-01.jpg` → `logo` | intero 64 / 76 / 88 | M, firma e fondo intatti |
| `contatti-01.jpg` → `conversation` | intera, massimo 612 ovunque | Copia x200 y0 880×564, entrambe le interlocutrici, niente nero o barra bianca |
| `home-02.jpg` → `portrait` | 5:4 / 3:2 / 7:8, 51% 42% | Ricci completi, occhi nel terzo alto, desktop 612×699 circa |
| `servizi-04.jpg` → `arch` | 4:3 64% 0% / 2:1 60% 0% / 4:5 72% 45% | Sommità dell’arco e postazione |
| `home-01.jpg` → `reception` | 3:2 60% 70% / 4:5 e 4:5 60% 100% | Copia x0 y512 1536×1536. Nicchie senza bocchetta, poco pavimento |
| `servizi-05.jpg` → `office` | intera, massimo 416 | Scrivania e lettino insieme |
| `servizi-02.jpg` → `consultation` | intera, massimo 400 | Copia x0 y0 591×552. Volto, mano e penna senza barra |
| `servizi-03.jpg` → `lecture` | intera, massimo 520 / 520 / 612 | Titolo proiettato, gesto e giacca integri |
| `home-04.jpg` → `workshop` | intera, massimo 168 / 180 / 224 | Prima fila e docente leggibili |

Lasciare fuori `chi-sono-01.jpg`, quasi duplicato della reception, e `chi-sono-02.jpg`, ritaglio verticale molto stretto della stessa docente. Escludere `home-03.jpg` per il marchio di terzi e `servizi-01.jpg` per la sfocatura senza soggetto. Nessuna foto falsa di pazienti o collaboratori. Le coordinate iniziali descrivono le copie esistenti, non filtri da riapplicare.

## Movimento

- Conservare `html[data-motion=enhanced]` solo con JS inizializzato, API disponibili e `prefers-reduced-motion: no-preference`. Ingresso una volta, H1 e intro da +8 px e opacità 0,8 in 420 ms, foto da scala 1,025 a 1 in 620 ms nel suo quadro, curva `cubic-bezier(.22,1,.36,1)` e fill `backwards`. Nessuna attesa per leggere o agire. Con ingresso diretto a frammento evitare il movimento iniziale.
- Un solo osservatore, `isIntersecting` e rapporto almeno 0,25 sul gruppo breve, poi `unobserve`. In guida i quattro titoli delle modalità e successivamente il principio del profilo passano da ink a rust. Nei percorsi sono i due titoli dei gesti a cambiare in ordine. Durata 320 ms, intervallo 100 ms. Nessuna riga che appare scorrendo. Ancore `:target` segnalate da un riquadro di fondo a contrasto carta o calcare sul titolo con piccolo rombo decorativo a lato, senza linea, salto o dipendenza dal colore.
- Sul solo puntatore fine con hover le frecce avanzano di 3 px lungo l’asse, il marchio cresce a 1,02, l’azione sale 2 px. Durata 160 ms, curva `cubic-bezier(.2,0,.2,1)`. Pressione +1 px in 90 ms. Dialogo da 6 px in 180 ms, chiusura immediata. Foto statiche ferme dopo l’ingresso.
- Senza JS, con API mancanti o movimento ridotto applicare lo stato finale, azzerare animazioni, transizioni e trasformazioni anche a hover e pressione. Focus, feedback di copia e hash istantanei. Scroll nativo immediato per tutte le ancore. Il recupero dei recapiti è indipendente da menu e movimento.

## Recapiti

### Confine di pubblicazione

La protezione ostacola la raccolta automatica dal sorgente statico. Uno script che esegue la pagina o decodifica il dato può recuperarlo. Se il repository è pubblico anche YAML, documenti, sorgenti e cronologia sono leggibili separatamente. La misura riguarda l’artefatto pubblicato, non offre segretezza né impedisce la lettura del DOM finale. L’unico artefatto distribuito è `dist/`.

1. Validare in build i valori in chiaro come nel modello. Conservare l’indirizzo e il telefono formattato per la lettura. Formare una tupla versionata `[1, email, phoneDisplay, mailPrefix, callPrefix, chatPrefixOrNull]`. I tre prefissi sono esattamente `mailto:`, `tel:` e `https://wa.me/`. Se manca `chatLabel` l’ultimo elemento è null. Nessun href completo è preparato dal template.
2. Serializzare la tupla con `JSON.stringify`, convertire in byte UTF-8 e codificare l’intera sequenza una volta in Base64 standard con padding. Passare all’HTML unicamente quel risultato in `data-contact`, una sola istanza per pagina canonica. I prefissi sono **dentro** la tupla. Mai letterali nel bundle, nemmeno come concatenazioni che il minificatore possa ricomporre. Non importare nel client il modulo di build, i documenti o costanti dei protocolli. Non esporre valori in commenti, testi nascosti, CSS, attributi, dati di idratazione, mappe, JSON-LD, anteprime, endpoint o URL di asset.
3. Astro genera in build sezione, invito, cautela, `contact.fallback` visibile per impostazione iniziale, regione di stato vuota e un `template` inerte per sole etichette, icone e comandi CMS. Nessun href di contatto, link fittizio, aria-label col valore, cifra disegnata o dato spezzato. Anche se lo script non parte il fallback resta. Non usare solo `noscript`. Riservare lo spazio stimato dei canali con minimi responsive, senza altezza fissa o buchi permanenti in modalità senza JS. Verificare CLS anche all’accesso diretto con hash.
4. Un modulo locale differito e indipendente decodifica `atob` → `Uint8Array` → `TextDecoder` UTF-8 rigoroso → `JSON.parse`. Verificare versione, lunghezza, tipi e valori ammessi con le stesse restrizioni del modello. Controllare i prefissi con sequenze di codici ASCII numerici ricostruite a runtime, non con letterali in chiaro. Rifiutare extra, controlli, destinazioni arbitrarie e chat incoerente con `chatLabel`. Solo ora comporre i tre href nel browser. Unire il prefisso di posta all’indirizzo, quello di chiamata al numero privato dei soli spazi e quello della chat, se presente, alle stesse cifre internazionali senza il più. Nessun parametro o messaggio precompilato. Per ogni canale creare un vero `a` con testo e href nel DOM tramite API sicure, mai `innerHTML`. Completare il frammento DOM fuori pagina e sostituire il fallback soltanto a successo completo, eliminare `data-contact` e non re-inizializzare. Se i dati sono corrotti mostrare `contact.error`, se mancano le API conservare `fallback`. Niente caricamenti, prefetch o invii prima della scelta.
5. Il contenitore `address` in stile normale contiene una lista. Associare etichetta visibile e valore del link con ID univoci e `aria-labelledby`, nell’ordine azione e dato. L’eventuale `reply` è descrizione della sola email. Chat mostra `chatLabel`, freccia esterna e `rel="noopener noreferrer"`. Il focus resta all’utente. L’informativa usa `privacy.contactLink` verso `#parliamone`. Senza JS si può leggere tutto il resto, inclusa la privacy, ma non scrivere o chiamare dal sito.

### Selezione, copia e verifica

Testo reale selezionabile, nessun canvas, immagine del testo, CSS invertito, spazi invisibili o intercettazione del copia nativo. Separare i nodi dell’indirizzo dopo `@` con `wbr` senza spazi aggiunti. Consentire `overflow-wrap:anywhere` come ultima risorsa e `min-width:0`, mantenere il dominio insieme quando possibile. Il numero mostra gli spazi del CMS. I pulsanti `copy.email` e `copy.phone` sono fratelli dei link e appaiono solo in contesto sicuro con `navigator.clipboard.writeText` disponibile. Al gesto esplicito copiare l’indirizzo esatto o il numero internazionale con più e senza spazi. La selezione manuale conserva la grafia visibile. Solo a promessa risolta annunciare `emailSuccess` o `phoneSuccess` nella regione `role=status`, `aria-live=polite` e `aria-atomic=true`. Su rifiuto annunciare `failure` e lasciare intatti selezione, link e focus. Ripetere l’annuncio anche alla seconda attivazione. Nessuna lettura degli appunti o salvataggio locale.

**Prova bloccante di produzione.** Il workflow attuale esegue i test prima della compilazione. Collegare un test Node dedicato in coda a `npm run build` dopo `astro build` e la pulizia, mantenendo lo stesso workflow. Un test condizionale su una vecchia `dist` è insufficiente. Fallire anche con directory assente, vuota o pagine mancanti.

- Visitare ricorsivamente ogni file e nome, anche nascosto, senza lista di estensioni. Controllare byte grezzi anche nei binari e testo UTF-8, incluse varianti con entità HTML o percent encoding nei formati testuali. Se esistono artefatti compressi ispezionare anche il contenuto decompresso. Vietare sorgenti, mappe e dati CMS copiati. Cercare senza distinzione di maiuscole `mailto:`, `tel:`, `wa.me`, indirizzi email e numero CMS in grafia originale, internazionale, con e senza più, nazionale, con spazi, punti, trattini o parentesi. Cercare anche altre email e sequenze telefoniche plausibili nei testi visibili e metadati. Non ridurre l’intero bundle a una sola catena di cifre.
- Derivare gli attesi dai file correnti e provare fixture isolate con valore diverso, contaminazioni in HTML, JS minificato, JSON, CSS, XML, TXT, file senza estensione e metadati binari. Un controllo positivo deve accettare il payload Base64 e rifiutare la stessa tupla esposta. Verificare a parte andata e ritorno della tupla, chiavi proibite nel grafo, link effettivi nel browser, fallback e copia. Errori con percorso e regola, mai contenuto. Non applicare la ricerca del chiaro al DOM **dopo** il montaggio.

## Ricerca e anteprime

`lang=it`, UTF-8, viewport scalabile, theme color carta. Titolo e descrizione esatti da `seo`. Canonical HTTPS assoluto per pagina, niente hash o query. Sitemap limitata tramite elenco positivo ai quattro URL canonici, robots con sitemap assoluta. OG `website`, `it_IT`, `site.brand`, titolo, descrizione e URL canonico. Conservare `summary_large_image`, JPEG 1200×630 da `guide.profile.image` centrato in alto col volto intero, URL assoluto, dimensioni e alt del ritratto, PNG 64×64 dal logo intero centrato sul fondo del marchio. Aggiornare anche i context predefiniti dei generatori.

Grafo JSON-LD a campi espliciti, serializzazione sicura già presente. `Person` con `@id` e `url` assoluti a `/#alice`, `name`, `jobTitle` e ritratto ottimizzato. Solo in guida quattro `Service` dai contenuti visibili del confronto, `@id` e `url` assoluti con relativo hash, `name` e `serviceType` dal titolo, `description` dal testo, `provider` riferito alla persona. Eliminare dai tipi, dalla generazione e dai test positivi `email`, `telephone` e ogni `contactPoint`. Nessun recapito nemmeno codificato nel grafo. Niente voti, prezzi, indirizzi, dati clinici o qualifiche dedotte.

Nessun cookie applicativo o analytics. La nota sul [trattamento degli IP di GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) descrive l’hosting. Far completare l’informativa sulla gestione effettiva delle richieste prima di pubblicare.

## Accessibilità e prestazioni

- Obiettivo WCAG 2.2 AA. Salto `ui.skip` primo al Tab, landmark denominati, `main` e `body#top` focalizzabili. Ogni frammento ha ID unico, `tabindex=-1` e margine di scorrimento 24 px. Contorno di 3 px offset 4, interno sui bersagli a tutta larghezza, mai coperto o ritagliato. Controllare Tab successivo, Shift+Tab, Esc, cronologia, accesso diretto, lettore di schermo, zoom 200%, reflow a 320, colori forzati, assenza di JS, movimento ridotto e stampa del curriculum.
- Dimensioni intrinseche e rapporto riservato. AVIF, WebP e JPEG tramite `Picture`. Una sola priorità hero per URL, rispettivamente `conversation`, `arch`, `office`, `lecture`. Logo eager normale, altre immagini lazy e decode asincrono, compreso `portrait`. Ricalcolare `sizes` dai nuovi span effettivi, canali e limiti incluso 320 e 1023, compensando i pixel persi da cover. Candidati 320, 480, 640, 768, 960, 1200 e naturale fino a 1440, tagli dedicati per marchio e inserto, mai oltre sorgente o 2× lo spazio utile corretto per il ritaglio. Controllare larghezze reali, nessun doppio download o file inutilizzato.
- Budget per foto di apertura 180 KiB mobile e 260 desktop, altre 160 ciascuna. Font totali 150 KiB, CSS 25 KiB gzip, JS 5 KiB gzip per pagina compresi recapiti. Primo schermo mobile entro 500 KiB a cache fredda. Mediana di tre corse Lighthouse mobile per URL su produzione. Performance e Best Practices almeno 95, Accessibilità e SEO 100. LCP ≤ 2,5 s, CLS ≤ 0,05, TBT ≤ 150 ms, obiettivo INP ≤ 200 ms se misurabile senza nuova telemetria.
