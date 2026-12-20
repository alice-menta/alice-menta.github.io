# Alice Menta · Testi v2 · Il passaggio di mano

Un blocco per file in `src/content/`. Solo il contenuto dei blocchi va nel CMS. L’ID editoriale è il nome del file senza estensione seguito dalle chiavi, come `center.example.check`. Le liste senza destinazioni pubbliche mantengono l’ordine scelto in redazione. Gli esempi sono ipotesi di lavoro, da leggere nella voce di Alice. Nessun virgolettato è attribuito a un cliente.

## Identità e comandi · site.yml

```yaml
name: Alice Menta
brand: Alice Menta Beauty Consultant
role: Clinic Manager, formatrice e consulente
logo:
  src: /media/logo.jpg
  alt: Alice Menta Beauty Consultant
nav:
  contexts: Per chi lavoro
  method: Come lavoro
  profile: Il mio percorso
  privacy: Privacy
action: Contatta Alice
ui:
  skip: Vai al contenuto
  primary: Navigazione principale
  secondary: Navigazione a piè di pagina
  open: Apri menu
  close: Chiudi menu
  back: Torna in alto
  returnHome: Torna alla pagina iniziale
  profileLink: Leggi il mio percorso
  methodLink: Confronta le modalità di lavoro
  exampleLabel: Un esempio
  checkLabel: Cosa osservare
legalLine: ""
```

Il nome dell’azione principale è unico. I nomi delle tre attività vengono da `center.label`, `clinic.label` e `training.label`. Anche il menu e i collegamenti di riserva degli alias attingono a queste voci e a `site`.

## Scelta, metodo e profilo · guide.yml

```yaml
seo:
  title: Alice Menta | Consulenza e formazione in estetica
  description: Lavoro con centri estetici, studi medico-estetici e società di formazione. Scopri come affianco chi gestisce il team, accoglie le persone e propone percorsi.
hero:
  title: Consulenza e formazione nel mondo dell’estetica
  intro: Sono Alice Menta. Lavoro con chi gestisce un centro o uno studio, con chi accoglie clienti e pazienti e con chi progetta corsi per queste persone.
  question: Dove lavori?
  image:
    src: /media/conversation.jpg
    alt: Alice conversa con la persona seduta di fronte a lei e accompagna le parole con un gesto della mano.
method:
  title: Quando serve un corso e quando conviene lavorare sul campo?
  intro: Prima di scegliere, raccontami un episodio. Se una cliente esce con un dubbio, mi interessa sapere in quale momento è nato e chi ha avuto l’occasione di ascoltarlo.
  consulting:
    title: Consulenza individuale
    text: Se devi decidere da dove partire, ci incontriamo online o di persona. Analizziamo la tua attività, fissiamo le priorità e prepariamo un piano d’azione. Poi verifichiamo insieme come procede.
  classroom:
    title: Formazione in aula
    text: Se vuoi che il team faccia pratica insieme, possiamo lavorare nel tuo centro o in un’aula condivisa con professioniste di altre strutture. Confrontiamo modi diversi di affrontare la stessa situazione.
  onsite:
    title: Affiancamento in struttura
    text: Se in aula è tutto chiaro e poi al banco qualcosa si perde, vengo da te. Osservo un passaggio di lavoro e ti do un suggerimento che puoi provare subito.
  medical:
    title: Formazione per studi medici
    text: Affianco il medico e il personale direttamente in studio. Possiamo dedicare gli incontri online alla strategia e all’organizzazione del lavoro.
timing:
  title: Quanto dura il percorso?
  text: Per darti un’indicazione sui tempi ho bisogno di capire su cosa vuoi lavorare, chi sarà coinvolto e quanto spazio avete a disposizione. Possiamo parlarne già nel primo scambio.
profile:
  title: Cosa porto dall’attività di Clinic Manager in aula
  intro: Ho imparato che spiegare bene un percorso e accorgersi che la persona davanti a te è ancora incerta sono due competenze diverse. Nella gestione di un centro mi servono entrambe.
  text: Per questo in aula parto da quello che ho vissuto e provato sul lavoro. Mi piace fermarmi sul momento in cui una persona esita. A volte la cosa più utile che possiamo fare è lasciarle il tempo di scegliere.
  principle: Sapere, saper fare, saper essere.
  trainingLink: Vai alla mia formazione
  image:
    src: /media/portrait.jpg
    alt: Alice Menta sorride davanti agli scaffali di prodotti di un centro estetico.
education:
  title: La mia formazione
  items:
    - title: Vendita e consulenza
      text: Dopo il diploma al Liceo Linguistico Giuridico-Economico G. Parini ho seguito i corsi interni ed esterni del Metodo Figurella sulla gestione dell’attività e sulla vendita.
    - title: Accoglienza e lavoro di squadra
      text: Con lo Studio Dalla Dea ho studiato consulenza, leadership, comunicazione e gestione del team. Alla Beauty Training Academy ho approfondito la vendita, l’accoglienza, l’organizzazione e il metodo Insights®.
    - title: Gestione di una struttura
      text: Ho frequentato il Master in Leadership for Business People, con un lavoro sul public speaking, sulla gestione del team e sul lean management. In parallelo ho studiato tecnologie, cosmetici, tecniche e protocolli in ambito medico-estetico.
    - title: Progettazione e conduzione dei corsi
      text: Ho conseguito il Master in Formazione Formatori presso l’Università Mercatorum. Alla Stefano Santori Academy ho ottenuto la certificazione Practitioner PNL e approfondito il public speaking avanzato e la gestione dell’aula.
    - title: Coaching
      text: Oggi sono anche Professione Coach e NLP Certified Coach. Il coaching mi aiuta a capire che cosa una persona desidera cambiare nel proprio modo di lavorare.
prompt: Raccontami cosa succede durante una giornata di lavoro e quale passaggio vorresti rendere più semplice.
```

`guide.timing` è la risposta comune alle quattro pagine. La fonte non dà durate standard. Se Alice conferma tempi diversi per attività, usare il campo facoltativo `duration` del relativo percorso. Il ritratto di `profile` alimenta anche l’anteprima social.

## Centri estetici · center.yml

```yaml
label: Centri estetici
seo:
  title: Vendita e gestione del centro estetico | Alice Menta
  description: Consulenza per titolari e manager, formazione e affiancamento per estetiste e reception. Lavoriamo su vendita, organizzazione e continuità con la cliente.
hero:
  title: La vendita nel centro estetico, dalla cabina alla reception
  intro: Una cliente chiede tempo per pensarci. Quando torna al banco, chi la accoglie sa già che cosa le hai proposto e quali dubbi le sono rimasti?
  aim: Ti aiuto a dare continuità alla proposta, rispettando la scelta della cliente.
  image:
    src: /media/arch.jpg
    alt: Una postazione con sedia e specchio accanto al passaggio ad arco del centro.
example:
  title: Una proposta lasciata in sospeso
  intro: Immagina che la cliente sia interessata, ma tema di non riuscire a seguire il percorso con regolarità.
  first:
    title: In cabina
    text: L’estetista può chiederle quali impegni rendono difficile tornare. Prima di salutarla, chiarisce con lei che cosa vorrebbe verificare al banco.
  next:
    title: Alla reception
    text: Chi la accoglie può ripartire dalla disponibilità degli orari. La cliente può decidere se fissare un appuntamento o prendersi ancora del tempo.
  check: Per capire dove si interrompe la vendita, confronta con il team il valore delle proposte fatte e quello dei percorsi acquistati. Per le proposte rimaste aperte, sapete dire che cosa ha frenato la cliente?
  image:
    src: /media/reception.jpg
    alt: Il banco di accoglienza e la parete con nicchie ad arco all’ingresso del centro.
work:
  title: Il lavoro con te e con il team
  items:
    - title: Con chi gestisce il centro
      text: In un colloquio individuale online o in presenza scegliamo una priorità, dalla distribuzione dei compiti alla gestione delle vendite. Prepariamo un piano e ne seguiamo l’andamento.
    - title: Con estetiste e receptionist
      text: In aula, nel tuo centro o insieme ad altre professioniste, lavoriamo su ascolto, obiezioni e vendita consulenziale. Possiamo dedicare spazio anche alla gestione del tempo e alla fidelizzazione.
    - title: Durante la giornata di lavoro
      text: Con l’affiancamento in struttura osservo come vi passate le informazioni. Vi do indicazioni sul momento e riproviamo il passaggio insieme.
trust: Come Clinic Manager so quanto sia delicato tenere insieme gli obiettivi di vendita e i tempi di ogni cliente.
prompt: Dimmi chi segue la cliente in cabina, chi la accoglie al banco e dove senti che il discorso si interrompe.
```

## Studi medici e cliniche · clinic.yml

```yaml
label: Studi medici e cliniche
seo:
  title: Formazione per studi e cliniche medico-estetiche | Alice Menta
  description: Affianco medici, assistenti e reception nella comunicazione con il paziente. In studio lavoriamo sull’accoglienza, online anche sull’organizzazione.
hero:
  title: Formazione per chi accoglie il paziente in studio
  intro: Il medico ha spiegato il percorso. Prima di uscire, il paziente fa un’altra domanda alla reception. Chi può rispondergli?
  aim: Lavoro con medici e team medico-estetici perché il paziente sappia a chi rivolgersi in ogni momento.
  image:
    src: /media/office.jpg
    alt: La scrivania, le sedie e il lettino in uno studio medico-estetico.
example:
  title: Un dubbio alla fine della visita
  intro: Immagina che il paziente voglia capire sia come organizzare il prossimo incontro sia perché il medico gli abbia indicato un trattamento.
  first:
    title: La parte organizzativa
    text: Alla reception si può riprendere il calendario degli incontri e chiarire come fissare il prossimo appuntamento.
  next:
    title: La domanda per il medico
    text: Per il dubbio sul trattamento, chi è al banco può spiegare al paziente come tornare a parlarne con il medico.
  check: Provate a fare la stessa domanda a chi accoglie e a chi assiste il medico. Il paziente riceverebbe la stessa indicazione su chi contattare?
  image:
    src: /media/consultation.jpg
    alt: Alice ascolta la persona di fronte a lei con la penna sul foglio.
work:
  title: I ruoli e i tempi dello studio
  items:
    - title: In studio con il team
      text: Con medici, receptionist, assistenti e coordinatori ripercorriamo l’accoglienza e i passaggi tra un incontro e il successivo. Ci esercitiamo a spiegare il percorso indicato dal medico e ad ascoltare le perplessità del paziente.
    - title: Anche online con chi organizza il lavoro
      text: Possiamo dedicare gli incontri a distanza alla strategia e all’organizzazione. Stabiliamo chi segue ogni passaggio e come mantenere il contatto con il paziente.
trust: Mi occupo della formazione del personale e dell’organizzazione dello studio. Le indicazioni cliniche restano di competenza del medico.
prompt: Indicami i ruoli coinvolti e il momento in cui nascono più domande, dall’accoglienza al ritorno in studio.
```

## Società di formazione · training.yml

```yaml
label: Società di formazione
seo:
  title: Corsi per professionisti del settore beauty | Alice Menta
  description: Collaboro con le società di formazione alla progettazione di corsi per estetiste, receptionist e responsabili. Dalla scelta del tema alla pratica in aula.
hero:
  title: Un corso per chi lavora nell’estetica
  intro: Se organizzi un corso sulla vendita, la prima cosa che ti chiedo è chi avrò davanti. Un’estetista e una receptionist incontrano la stessa cliente in momenti diversi.
  aim: Progettiamo la lezione a partire da quello che vorresti veder fare ai partecipanti al rientro al lavoro.
  image:
    src: /media/lecture.jpg
    alt: Alice in giacca arancione indica una diapositiva sulle competenze nel settore estetico.
example:
  title: Dall’aula al primo colloquio con una cliente
  intro: Prendiamo un tema ampio come la gestione delle obiezioni. Per fare pratica possiamo partire da una cliente che trova la proposta troppo costosa.
  first:
    title: In aula
    text: Chiedo alle partecipanti come risponderebbero. Confrontiamo le domande che aiutano a capire il dubbio e le risposte che anticipano troppo la decisione.
  next:
    title: Al rientro al lavoro
    text: Una domanda da provare potrebbe essere «Quale parte della proposta vorresti capire meglio?». Poi, anche se abbiamo molto da spiegare, lasciamo alla cliente il tempo di rispondere.
  check: Alla fine dell’esercizio, ogni partecipante sa formulare una domanda adatta al proprio ruolo e spiegare che cosa vuole capire?
  image:
    src: /media/workshop.jpg
    alt: Alice parla alle partecipanti sedute in prima fila durante un corso.
work:
  title: Come costruiamo il programma
  items:
    - title: I destinatari e il tema
      text: Partiamo dai ruoli e dall’esperienza dei partecipanti. Possiamo lavorare sulla vendita etica, sulla comunicazione con la clientela, sulla leadership o sull’organizzazione del tempo.
    - title: La scelta dell’aula
      text: Se lavoriamo all’interno di un centro, prendiamo in esame le esigenze del suo team. In un’aula condivisa possiamo mettere a confronto abitudini di strutture diverse.
    - title: La pratica
      text: Scelgo con te una situazione da portare in aula. Dalle risposte dei partecipanti ricaviamo modi diversi di affrontarla e discutiamo quando usarli.
trust: Ho conseguito il Master in Formazione Formatori presso l’Università Mercatorum. In aula porto anche la mia esperienza di Clinic Manager.
prompt: Scrivimi a chi è rivolto il corso, quale tema hai in mente e quanto tempo avete a disposizione.
```

## Recapiti e informativa · contact.yml

```yaml
title: Come contattarmi
caution: Per tutelare la riservatezza di tutti, lascia fuori nomi, dati sanitari e dettagli che possano identificare clienti o pazienti.
channels:
  email: alicementa81@gmail.com
  phone: "+39 347 30 96 150"
  emailLabel: Scrivimi via email
  phoneLabel: Chiamami
  chatLabel: Scrivimi su WhatsApp
  reply: Per consulenze, formazione e collaborazioni ti rispondo via email entro 24 ore.
copy:
  email: Copia email
  phone: Copia numero
  emailSuccess: Email copiata.
  phoneSuccess: Numero copiato.
  failure: Non ho potuto copiare il recapito. Selezionalo e copialo manualmente.
fallback: Per vedere i miei recapiti, attiva JavaScript per questo sito e ricarica la pagina.
error: Non riesco a mostrare i recapiti. Ricarica la pagina con JavaScript attivo o prova con un altro browser.
privacy:
  title: Privacy e contatti
  items:
    - title: Quando visiti il sito
      text: Questo sito non usa strumenti di tracciamento. GitHub Pages ospita il sito e registra l’indirizzo IP di chi lo visita per motivi di sicurezza.
    - title: Quando mi scrivi o mi chiami
      text: Uso le informazioni che mi comunichi per rispondere alla tua richiesta. Per ricontattarti mi serve un tuo recapito.
    - title: Le applicazioni che usi
      text: Quando scegli un recapito, si apre l’applicazione che usi per scrivere o chiamare. A questi servizi si applicano le rispettive informative sulla privacy.
    - title: Le richieste sui tuoi dati
      text: Per informazioni sull’uso dei tuoi dati o per chiederne la rettifica o la cancellazione puoi scrivermi ai recapiti indicati in questa pagina.
  providerLabel: Leggi l’informativa di GitHub
  providerUrl: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement
  contactLink: Vai ai recapiti di Alice
```

I valori di `channels` restano in chiaro nella sorgente editoriale. Solo il componente descritto nella [specifica](design-spec.md) può trasformarli in recapiti visibili. Il messaggio di risposta riguarda esclusivamente la posta. Svuotare `reply` per togliere la promessa e `chatLabel` per disattivare il canale se Alice non lo conferma. La nota privacy è una bozza tecnica da completare con la titolare prima del lancio. Nessuna delle note redazionali va pubblicata.
