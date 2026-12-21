# Site v3 contract: pages, routes and content schema

Source brief: `_source/brief-riposizionamento-2026-12.md`. Plan: `docs/plans/riposizionamento-plan.md`.
This file is the single contract between content (`src/content/**`) and code. Both sides follow it exactly.

## Notation

- `line`: one-line string, no line breaks. `text`: string, may be long; never contains manual line breaks.
- `photo`: `{ src: line, alt: line }`, `src` is `/media/<file>` and the file must exist in `src/assets/media/`.
- `pair`: `{ title: line, text: text }`.
- `paragraphs`: list of `text`, 1-6 items; each item renders as one `<p>`.
- `hero`: `{ eyebrow: line, title: line, intro: text, image: photo }`.
- `topics`: `{ title: line, intro?: text, groups: list (1-6) of { title?: line, items: list (1-14) of line } }`.
- `steps`: `{ title: line, intro?: text, items: list (1-8) of pair }` (rendered numbered).
- `?` marks an optional field (absent, `null` or empty string mean absent). Every other field is required. Unknown keys are errors.
- Every page file has `seo: { title: line, description: text }` and `prompt: text` (the sentence that opens the contact section at the bottom of the page), unless stated otherwise.

## Page keys, routes and files

| Key | Route | File | Menu label source |
|---|---|---|---|
| home | `/` | `home.yml` | `site.nav.home` |
| profile | `/chi-sono/` | `profile.yml` | `profile.label` |
| consulting | `/consulenza-strategica/` | `consulting.yml` | `consulting.label` |
| people | `/persone-e-leadership/` | `people.yml` | `people.label` |
| training | `/formazione/` | `training.yml` | `training.label` |
| guida | `/metodo-guida/` | `guida.yml` | `guida.label` |
| onsite | `/affiancamento/` | `onsite.yml` | `onsite.label` |
| contact | `/contatti/` | `contact.yml` | `contact.label` |
| center | `/centri-estetici/` | `center.yml` | audience |
| clinic | `/studi-medici/` | `clinic.yml` | audience |
| academy | `/societa-di-formazione/` | `academy.yml` | audience |
| projects | `/progetti/` and `/progetti/<file name>/` | `projects.yml` + `progetti/*.yml` | `projects.label` |

- Main menu order: home, profile, consulting, people, training, guida, onsite, contact (the brief's order). "Contatti" is the header action button; the logo also links home.
- Areas (the four fields of work, in this order): consulting, people, training, onsite. GUIDA is the method that runs through them.
- Audiences (in this order): center, clinic, academy.
- `progetti/` is a folder collection. The file name (without `.yml`) is the URL slug; titles never build URLs. With zero entries `/progetti/` is not built and no link to it is shown.
- Legacy Google Sites paths: `/home-page/` redirects to `/`, `/servizi/` redirects to `/#aree`. `/chi-sono/` and `/contatti/` are real pages now; `/chi-sono/#formazione` and `/contatti/#privacy` must exist as fragments.
- Deleted: `guide.yml` (its education list moves to `profile.yml`). `training.yml` is now the Formazione area page; the former training audience lives in `academy.yml`.

## site.yml

```
name: line                     # Alice Menta
brand: line                    # Alice Menta Beauty Consultant (logo text, unchanged)
role: line                     # positioning line
logo: photo
nav: { home: line, privacy: line, areas: line, audiences: line, projects: line }   # footer group headings + home + privacy
action: line                   # header/primary action label, leads to /contatti/
ui: { skip, primary, secondary, open, close, back, returnHome, readMore, exampleLabel, checkLabel,
      phaseMore, allProjects, kinds: { corso, laboratorio, progetto, collaborazione, approfondimento } }  # all line
legalLine?: line
```

## home.yml

```
seo, prompt
hero: hero                     # eyebrow = "Alice Menta", title = the positioning, intro = the central message
principle: { text: line, note?: text }          # "Le persone fanno la differenza, ..." rendered large
areas: { title: line, intro: text }             # cards built from the four area pages (label + summary + hero.image)
thread: { title: line, items: list (3) of pair } # formazione = strumento, consulenza = percorso, affiancamento = comportamenti
guida: { title: line, text: text, action: line } # brand band; links to /metodo-guida/
audiences: { title: line, intro: text }         # cards built from center, clinic, academy (label + summary)
experience: { title: line, paragraphs, facts: list (2-4) of line, image: photo, action: line }  # links to /chi-sono/
projects?: { title: line, intro: text }         # shows the latest 3 entries when the collection is not empty
```

## profile.yml (Chi sono)

```
label: line, summary: text, seo, prompt
hero: hero
story: { title: line, paragraphs, image: photo }
field: { title: line, intro?: text, items: list (3-6) of pair }   # what the field work taught: clients, people, organisation, numbers
principle: { title: line, intro?: text, items: list (3) of pair }  # sapere, saper fare, saper essere
education: { title: line, items: list (1-10) of pair }           # fragment id "formazione"
```

## Area pages: consulting.yml, people.yml, training.yml, onsite.yml

Same schema for the four files.

```
label: line                    # menu label
summary: text                  # one or two sentences for the cards on the home page
seo, prompt
hero: hero
intro: { title: line, paragraphs }
topics: topics                 # the lists from the brief
approach?: steps               # how the work proceeds
aim: { title: line, text: text }
statement?: line               # one sentence shown large (e.g. "Dalla teoria alla pratica.")
recipients?: { title: line, items: list (1-8) of line }   # who it is for (training: titolari, responsabili, ...)
```

## guida.yml (Metodo GUIDA™)

```
label: line, summary: text, seo, prompt
mark: { name: line, symbol: line, logo?: photo }  # "Metodo GUIDA" + "™"; logo used instead of the text mark when present
hero: hero
intro: { title: line, paragraphs }
quote: text                    # "Non insegno alle persone a recitare..."
ream: { title: line, intro: text, items: list (1-6) of { letter: line, title: line, text: text } }
phases: { title: line, intro: text, items: list (5) of { letter: line, title: line, summary: text, details: paragraphs } }
outcomes: topics               # objectives and skills developed
contexts: { title: line, intro?: text, items: list (2-6) of pair }   # where it applies
delivery: { title: line, intro?: text, items: list (1-6) of pair }   # how the method is taught and transferred
book: { title: line, text: text }
projects: { title: line, intro: text }  # entries with guida: true; hidden when none
```

## contact.yml

Existing fields stay unchanged (`title, caution, channels, copy, fallback, error, privacy`). Added:

```
label: line, seo
hero: { eyebrow: line, title: line, intro: text, image: photo }
```

`/contatti/` shows the hero, the contact section (fragment `parliamone`) and the privacy block (fragment `privacy`). Other pages show the contact section at the bottom with their `prompt`; privacy is only on `/contatti/` and linked from the footer.

## Audience pages: center.yml, clinic.yml, academy.yml

Existing schema kept: `label, seo, hero (opening: title, intro, aim, image), example, work, duration?, trust, prompt`. Added `summary: text` for the home cards.

## projects.yml and progetti/*.yml

```
# projects.yml
label: line, seo, prompt
hero: { title: line, intro: text }

# progetti/<slug>.yml
title: line
kind: corso | laboratorio | progetto | collaborazione | approfondimento
status?: line                  # e.g. "In arrivo"
date?: YYYY-MM-DD              # newest first; entries without date after dated ones, then by title
summary: text
body: paragraphs
image?: photo
guida: boolean                 # also listed on /metodo-guida/
```

## Placeholders

Content the brief does not give (what REAM stands for, the names and contents of the five GUIDA phases) is written as `[Da completare con Alice] …` with a neutral working description. Never invent meanings for the letters.
