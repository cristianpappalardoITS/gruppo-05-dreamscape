# Documentazione del progetto

Linee guida e documentazione dettagliata. Per la panoramica del progetto vedi il [README principale](../README.md).

## Relazione finale

| Documento | Contenuto |
|-----------|-----------|
| [Relazione finale](relazione-finale/relazione-finale.md) ([PDF](relazione-finale/relazione-finale.pdf)) | Tutto il progetto: il gioco, il sito, la parte tecnica, il mercato e i costi |

## Linee guida

| Documento | Contenuto |
|-----------|-----------|
| [Flusso di lavoro su GitHub](workflow-github.md) | Board di GitHub Projects, issue, etichette, branch, commit, pull request |
| [Regole generali per il codice](regole-codice.md) | Lingua, formattazione, motore di gioco, backend, database, frontend, sicurezza, test |
| [Naming](naming.md) | Nomi per Java, database, API REST, frontend, file di documentazione |
| [Formattazione dei commenti](commenti.md) | Quando commentare, Javadoc, etichette `TODO`/`FIXME`, commenti in altri linguaggi |
| [Documentazione](documentazione.md) | Cosa documentare, dove e chi lo aggiorna |
| [Template](template.md) | Issue, bug, pull request, commit, classi Java, test, decisioni, verbali, `.editorconfig` |
| [Checklist PR](checklist-pr.md) | Controlli da fare prima di aprire una pull request |

## Decisioni

| Documento | Contenuto |
|-----------|-----------|
| [Decisioni del gruppo](decisioni/README.md) | Cosa si è deciso e perché, un file per tema, dal 26/10 a oggi, e cosa resta da decidere |

## Progettazione

| Documento | Contenuto |
|-----------|-----------|
| [Schema del database](database/schema.md) | Tabelle, diagrammi ER, scelte, regole dei service, migration Flyway |
| [schema.sql](database/schema.sql) | SQL completo dello schema, diviso nelle migration |
| [Simulazioni delle partite](proposte/simulazioni-partite.md) | 75.000 partite con il motore e il catalogo veri: confermati 20 punti vita e limite di 60 round, Il Campanile tra le Nuvole con Permanenza 5 (V103) |

L'elenco di tutte le API è in Swagger, con il backend avviato (`/swagger-ui.html`).
