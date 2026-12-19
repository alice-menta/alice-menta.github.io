# Alice Menta · Testi per il sito

Ogni blocco YAML è il contenuto integrale del file omonimo in `src/content/`. Gli identificativi si leggono dal nome del file fino alla chiave, per esempio `home.method.steps`. Le chiavi dei servizi restano stabili anche se cambiano i titoli. Le righe di lista sono contenuti ordinati, senza URL propri. Le note fuori dai blocchi sono per la redazione.

## Identità, navigazione e contatti · site.yml

```yaml
name: Alice Menta
brand: Alice Menta Beauty Consultant
role: Clinic Manager, formatrice e consulente
logo:
  src: /media/logo.jpg
  alt: Alice Menta Beauty Consultant
nav:
  home: Home
  about: Chi sono
  services: Servizi
  contact: Contatti
  privacy: Privacy
ui:
  skip: Vai al contenuto
  primary: Navigazione principale
  secondary: Navigazione a piè di pagina
  open: Apri menu
  close: Chiudi menu
  back: Torna in alto
  returnHome: Torna alla home
channels:
  email: alicementa81@gmail.com
  phone: "+39 347 30 96 150"
  emailLabel: Email
  phoneLabel: Telefono
  chatLabel: Scrivimi su WhatsApp
legalLine: ""
```

Il nome del collegamento al logo combina `logo.alt` e `ui.returnHome`. I recapiti sono unici per tutto il sito. Il piè di pagina riprende `name`, `role`, `nav` e i primi due recapiti. `legalLine` rimane invisibile finché la titolare non fornisce eventuali dati professionali da pubblicare.

## Home · home.yml

```yaml
seo:
  title: Alice Menta | Consulenza e formazione per il settore beauty
  description: Affianco centri estetici e studi medico-estetici nella gestione del team, nella vendita consulenziale e nell’accoglienza di clienti e pazienti.
hero:
  title: Consulenza e formazione per chi lavora nell’estetica
  intro: Sono Alice Menta, Clinic Manager. Lavoro con centri estetici e studi medico-estetici per migliorare il modo in cui le persone si organizzano, si parlano e accolgono chi entra.
  action: Scopri i servizi
  image:
    src: /media/portrait.jpg
    alt: Alice Menta sorride davanti agli scaffali di prodotti di un centro estetico.
method:
  title: Cosa succede dopo la prima telefonata?
  intro: Una cliente chiama per un’informazione. Quando arriva al centro, deve raccontare tutto da capo? È da situazioni come questa che mi piace partire.
  steps:
    - title: Ascolto
      text: Chiedo a chi risponde al telefono e a chi accoglie la cliente di raccontarmi quel passaggio, ciascuno dal proprio punto di vista.
    - title: Scelta
      text: Decidiamo insieme quali informazioni servono a chi riceverà la cliente e come farle arrivare.
    - title: Prova
      text: Mettiamo in pratica la soluzione. Al confronto successivo ci chiediamo cosa è diventato più semplice e dove ci si blocca ancora.
  image:
    src: /media/reception.jpg
    alt: Il banco di accoglienza accanto a una parete con nicchie ad arco.
  action: Conosci il mio percorso
directory:
  title: Di cosa ha bisogno il tuo team?
  intro: Lavoro con titolari, manager, estetiste, receptionist e medici. Collaboro anche con aziende del settore beauty e società di formazione.
voices:
  title: Le parole di chi ha lavorato con me
  entries: []
closing:
  title: Quale momento della giornata vorresti cambiare nel tuo centro?
  action: Raccontami cosa succede
```

Le quattro righe di `home.directory` usano `question` e `title` dei servizi corrispondenti. L’esempio della telefonata è una situazione illustrativa. Non presentarlo come testimonianza o caso documentato. `home.voices` rimane interamente assente finché non ci sono testi e attribuzioni autorizzati.

## Chi sono · about.yml

```yaml
seo:
  title: Alice Menta | Clinic Manager, formatrice e consulente
  description: Il mio percorso tra gestione di un centro, formazione in aula e coaching. Come lavoro con le persone nel settore beauty e medico-estetico.
hero:
  title: Sono Alice Menta
  intro: Come Clinic Manager conosco la distanza che può esserci tra una lezione sulla comunicazione e il momento in cui una cliente, davanti a te, esprime un dubbio.
  text: È lì che si incontrano i miei due lavori. In aula porto quello che ho sperimentato nella gestione di un centro. Nel centro affianco le persone mentre trovano le parole e i gesti più adatti al loro ruolo.
  action: Esplora la mia formazione
  image:
    src: /media/lecture.jpg
    alt: Alice Menta in giacca arancione indica una diapositiva durante una lezione sulle competenze nel settore estetico.
vision:
  title: La mia idea di formazione
  lines:
    - title: Sapere
      text: Capire perché una cliente esita prima di scegliere un percorso.
    - title: Saper fare
      text: Fare una domanda, lasciarle il tempo di rispondere e spiegarle le possibilità con chiarezza.
    - title: Saper essere
      text: Rispettare la sua scelta, anche quando decide di aspettare.
values:
  title: Cosa conta per me quando lavoro con le persone
  items:
    - title: Ascolto
      text: Prima di proporre un cambiamento voglio capire come vivi il tuo lavoro.
    - title: Esperienza
      text: Insegno ciò che ho avuto modo di mettere alla prova.
    - title: Verità
      text: Dico con rispetto anche quello che può essere difficile sentirsi dire.
    - title: Studio
      text: Continuo a studiare per rimettere in discussione le mie abitudini.
    - title: Impegno
      text: Torno insieme a te sui passaggi che richiedono più pratica.
  image:
    src: /media/speaker.jpg
    alt: Alice con microfono e telecomando mentre si rivolge all’aula.
training:
  title: La mia formazione
  items:
    - title: Le basi della consulenza
      text: Dopo il diploma al Liceo Linguistico Giuridico-Economico G. Parini ho approfondito la gestione dell’attività e la vendita con i corsi interni ed esterni del Metodo Figurella.
    - title: La relazione con il cliente e con il team
      text: Con lo Studio Dalla Dea ho studiato consulenza, leadership, comunicazione e gestione del team. Alla Beauty Training Academy ho approfondito vendita, accoglienza, organizzazione e metodo Insights®.
    - title: La gestione di una struttura
      text: Ho frequentato il Master in Leadership for Business People, dedicandomi al public speaking, alla gestione del team e al lean management. In parallelo ho studiato tecnologie, cosmetici, tecniche e protocolli in ambito medico-estetico.
    - title: Il lavoro in aula
      text: Ho conseguito il Master in Formazione Formatori presso l’Università Mercatorum. Alla Stefano Santori Academy ho ottenuto la certificazione Practitioner PNL e approfondito il public speaking avanzato e la gestione dell’aula.
    - title: Il coaching
      text: Oggi sono anche Professione Coach e NLP Certified Coach. Il coaching mi aiuta a capire che cosa una persona vuole cambiare e quale passo si sente pronta a fare.
closing:
  title: Come si traduce tutto questo nel tuo centro?
  action: Guarda come lavoro
```

Affiancare `site.role` al nome in apertura. Le denominazioni dei percorsi sono quelle pubblicate da Alice. Non aggiungere enti, anni, gradi di studio o qualifiche sanitarie.

## Servizi · services.yml

```yaml
seo:
  title: Consulenza e formazione per centri estetici e studi | Alice Menta
  description: Consulenze individuali, formazione in aula e affiancamento in struttura per chi gestisce un centro estetico o lavora in uno studio medico-estetico.
hero:
  title: Servizi per centri estetici e studi medico-estetici
  intro: Possiamo lavorare insieme sulla gestione del centro, riunire il team in aula o affiancare le persone durante la giornata di lavoro.
  action: Chiedimi informazioni
  indexLabel: Vai a un servizio
  image:
    src: /media/arch.jpg
    alt: Una postazione di lavoro accanto al passaggio ad arco di un centro estetico.
consulting:
  title: Consulenza personalizzata
  question: Da dove comincio per riorganizzare il centro?
  intro: Se hai molte decisioni da prendere, ti aiuto a scegliere la prima. Lavoro con titolari, responsabili, liberi professionisti, aziende beauty e società di formazione.
  focus: Il piano di lavoro
  items:
    - In un colloquio individuale, in presenza oppure online, mi racconti cosa vuoi ottenere.
    - Analizziamo come funziona oggi la tua attività e quali difficoltà incontri.
    - Stabiliamo le priorità e prepariamo un piano d’azione.
    - Confrontiamo i risultati con gli obiettivi e adattiamo il piano quando serve.
  image:
    src: /media/consultation.jpg
    alt: Alice prende appunti mentre ascolta la persona seduta di fronte a lei.
classroom:
  title: Formazione in aula
  question: Come parliamo di vendita con il team?
  intro: Partiamo da un dubbio che una cliente potrebbe esprimere. Come risponderesti? Confrontare le risposte aiuta a riconoscere la differenza tra spiegare una proposta e fare pressione.
  focus: I temi che possiamo approfondire
  items:
    - Vendita consulenziale ed etica
    - Comunicazione con la clientela e gestione delle obiezioni
    - Esperienza del cliente e fidelizzazione
    - Leadership e gestione del team
    - Organizzazione interna e gestione del tempo
  image:
    src: /media/workshop.jpg
    alt: Alice parla alle partecipanti di un corso sedute davanti a lei.
onsite:
  title: Affiancamento in struttura
  question: Come portiamo nel lavoro quello che abbiamo imparato?
  intro: Vengo nel tuo centro e lavoro accanto alle persone. Possiamo osservare, per esempio, come un’estetista presenta un percorso e come la reception riprende il discorso al momento di fissare l’appuntamento.
  focus: Il lavoro sul campo
  items:
    - Osservo insieme a te i comportamenti e i passaggi tra ruoli.
    - Affianco il team nell’accoglienza, nella vendita e nella gestione dei rapporti con i clienti.
    - Do indicazioni sul momento, così chi le riceve può provarle subito.
    - Uso il coaching per aiutare chi lavora nel centro a valutare cosa ha funzionato e cosa riprovare.
  image:
    src: /media/entrance.jpg
    alt: L’ingresso del centro, con la panca curva e il corridoio verso le cabine.
medical:
  title: Formazione per studi medici
  question: Come accompagniamo il paziente tra un incontro e il successivo?
  intro: Lavoro con medici, receptionist, assistenti, collaboratori e coordinatori dell’area estetica. Ci occupiamo di come lo studio accoglie il paziente e gli spiega i passaggi del percorso indicato dal medico.
  focus: La relazione con il paziente
  items:
    - Curare il primo contatto e l’accoglienza in studio.
    - Presentare il percorso nel suo insieme e chiarire il ruolo dei singoli trattamenti.
    - Ascoltare i dubbi e comunicare con chiarezza il valore dei protocolli.
    - Coordinare chi segue il paziente nelle diverse fasi del percorso.
  image:
    src: /media/office.jpg
    alt: Uno studio con scrivania, sedie e lettino per i trattamenti.
faq:
  title: Domande sui percorsi
  items:
    - title: Che ruolo ha la reception nella formazione?
      text: Con chi lavora alla reception possiamo concentrarci sul primo contatto, sull’accoglienza e sul passaggio delle informazioni a chi seguirà il cliente o il paziente.
    - title: Dove si svolge la formazione in aula?
      text: Posso lavorare nel tuo centro con il tuo team oppure in un’aula condivisa, dove confrontarsi con professioniste di altre strutture.
    - title: Quali attività possiamo svolgere online?
      text: Possiamo fare online i colloqui individuali di consulenza e lavorare sulla strategia e sull’organizzazione dello studio medico. Per l’affiancamento operativo vengo in struttura.
    - title: Lavori anche con le società di formazione?
      text: Sì. Possiamo progettare insieme il percorso partendo dai ruoli dei partecipanti e dalle competenze che desideri sviluppare.
closing:
  title: Hai in mente un’esigenza precisa per il tuo team?
  action: Parliamone insieme
```

L’indice ripete i quattro `title`. Per ogni servizio `question` è la domanda del lettore, mai una citazione attribuita. In aula e in studio le modalità sono esplicitate anche dalle risposte della sezione finale.

## Contatti e nota privacy · contact.yml

```yaml
seo:
  title: Contatti | Alice Menta Beauty Consultant
  description: Scrivimi per una consulenza, un corso o una collaborazione nel settore beauty e medico-estetico. Puoi contattarmi via email, telefono o WhatsApp.
hero:
  title: Contattami per una consulenza o un corso
  intro: Raccontami che ruolo hai e cosa vorresti cambiare nel tuo centro o nel tuo studio. Se stai progettando un corso, mi interessa sapere chi sarà in aula.
  reply: Per consulenze, formazione e collaborazioni ti rispondo via email entro 24 ore.
  image:
    src: /media/conversation.jpg
    alt: Alice conversa con una professionista seduta dall’altra parte del tavolo.
privacy:
  title: Privacy e contatti
  items:
    - title: Quando visiti il sito
      text: Questo sito non usa cookie né strumenti di tracciamento. GitHub Pages, che ospita le pagine, registra l’indirizzo IP dei visitatori per ragioni di sicurezza.
    - title: Quando mi contatti
      text: Uso i recapiti e le informazioni che scegli di condividere per rispondere alla tua richiesta. Per farlo ho bisogno di un modo per ricontattarti. Evita di inviare dati sanitari o informazioni che identifichino clienti o pazienti.
    - title: I servizi che scegli
      text: I collegamenti aprono la tua applicazione di posta, il telefono o WhatsApp. A questi servizi si applicano le rispettive informative sulla privacy.
    - title: I tuoi dati
      text: Puoi scrivermi per chiedere accesso, rettifica o cancellazione dei tuoi dati, per limitarne il trattamento, opporti o richiederne la portabilità nei casi previsti. Puoi presentare reclamo al Garante per la protezione dei dati personali.
  providerLabel: Leggi l’informativa di GitHub
  providerUrl: https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement
```

Per i tre collegamenti e il riferimento a fine nota usare `site.channels`. La promessa delle 24 ore è presente nella fonte e riguarda le email. La nota descrive il sito previsto e il contatto diretto. Prima della pubblicazione va verificata con Alice rispetto alla gestione effettiva dei dati, come indicato nel piano.
