export const changelog = [
  {
    id: 1,
    title: "Automatische backendstatus en meldingen",
    date: "2026-12-24",
    type: "improvement",
    description:
      "De applicatie controleert automatisch of de backend bereikbaar is en toont passende meldingen.",
  },
  {
    id: 2,
    title: "Changelog toegevoegd ",
    date: "2026-12-24",
    type: "feature",
    description:
      "Een changelog toegevoegd welke bereikbaar is vanaf de Landingspage. Gesorteerd op laatste update eerst.",
  },
  {
    id: 3,
    type: "improvement",
    date: "2026-12-25",
    title: "Cloudinary-integratie voor bonnen",
    description:
      "Bonnen kunnen nu via Cloudinary worden opgeslagen en beheerd. De uploadfunctionaliteit is verbeterd en bonnen kunnen veilig worden verwijderd zonder dat gekoppelde transacties verloren gaan.",
    changes: [
      "Cloudinary geïntegreerd voor het opslaan van bonnen.",
      "Single upload en multi-upload getest.",
      "Ondersteuning toegevoegd voor lokale en Cloudinary-opslag.",
      "Verwijderen van bonnen uit Cloudinary mogelijk gemaakt.",
      "Gekoppelde transacties blijven behouden bij het verwijderen van bonnen.",
      "Navigatie naar het bonnenoverzicht verbeterd.",
    ],
  },
  {
    id: 4,
    type: "improvement",
    date: "2026-12-25",
    title: "Verbeterde betrouwbaarheid van het dashboard",
    description:
      "Het dashboard toont inkomsten en uitgaven nu betrouwbaarder bij het laden en wisselen van maanden. Tijdelijke nulwaarden zijn vervangen door duidelijke laad- en foutmeldingen.",
    changes: [
      "Transacties en inkomsten worden nu vanuit één gegevensaanvraag verwerkt.",
      "Voorkomen dat afzonderlijke maandaanvragen elkaar overschrijven.",
      "Laadmelding toegevoegd zodat inkomsten niet tijdelijk als €0,00 verschijnen.",
      "Foutmelding met een knop 'Opnieuw proberen' toegevoegd.",
      "Automatische maandselectie verbeterd om onjuiste gegevensweergave te voorkomen.",
      "Bestaande berekening van inkomsten en uitgaven behouden.",
    ],
  },
  {
    id: 5,
    type: "improvement",
    date: "2026-12-25",
    title: "Correcte budgetvoortgang en transactiedatums",
    description:
      "De uitgavenverdeling en budgetvoortgang gebruiken nu hetzelfde budget en dezelfde transacties. Transacties behouden hun juiste kalenderdatum, zodat inkomsten niet meer in een verkeerde maand verschijnen.",
  },
  {
    id: 6,
    type: "improvement",
    date: "2026-12-25",
    title: "Transacties categoriseren",
    description:
      "Wijzig de categorie via de badge of het potlood, of maak een nieuwe categorie aan. De keuze wordt opgeslagen en waar mogelijk voor toekomstige transacties van dezelfde winkel onthouden. Bestaande subcategorieën blijven behouden.",
  },
  {
    id: 7,
    type: "improvement",
    date: "2026-12-25",
    title: "Nieuwe categorieën aanmaken hersteld",
    description:
      "Een fout bij het aanmaken van categorieën is opgelost. Ook na het importeren van categorieën blijven nieuwe categorieën correct aan te maken.",
  },
  {
    id: 8,
    type: "improvement",
    date: "2026-12-25",
    title: "Betrouwbaardere transactie-import",
    description:
      "Transacties uit CSV- en PDF-bestanden worden gecontroleerd na elkaar opgeslagen. Bij een onderbreking blijven de resterende transacties beschikbaar om opnieuw te proberen.",
  },
  {
    id: 9,
    type: "improvement",
    date: "2026-12-25",
    title: "Winkelvoorkeuren en databaseverbindingen hersteld",
    description:
      "Ongeldige betrouwbaarheidswaarden van winkelvoorkeuren zijn hersteld zonder categoriekeuzes te wijzigen. De berekening is verbeterd en het aantal databaseverbindingen is begrensd.",
  },
  {
    id: 10,
    type: "improvement",
    date: "2026-12-28",
    title: "Betrouwbare budgetvalidatie",
    description:
      "Subbudgetten mogen samen niet hoger zijn dan het maandbudget. Deze controle geldt ook bij wijzigingen en gelijktijdige aanvragen.",
  },
  {
    id: 11,
    type: "feature",
    date: "2026-12-28",
    title: "Budgetanalyse en navigatie",
    description:
      "De uitgavenanalyse heeft een eigen pagina. Navigatie en instellingen houden rekening met de geselecteerde maand en resterende subbudgetten worden correct weergegeven.",
  },
  {
    id: 12,
    type: "improvement",
    date: "2026-12-28",
    title: "Docker-ontwikkelomgeving",
    description:
      "De frontend, backend en PostgreSQL kunnen lokaal met Docker worden gestart. Voor PostgreSQL-integratietests is een afzonderlijke testdatabase ingericht.",
  },
  {
    id: 13,
    type: "improvement",
    date: "2026-12-28",
    title: "Opstarten en updates bekijken",
    description:
      "De startknop wordt beschikbaar zodra de backend reageert of na maximaal 90 seconden. De changelog is weer bereikbaar vanaf de landingspagina.",
  },
  {
    id: 14,
    type: "feature",
    date: "2026-12-29",
    title: "Nieuw budgetoverzicht en Engelse taal",
    description:
      "De budgetpagina toont je subbudgetten naast de verdeling van het maandbudget, en de app is in het Nederlands en Engels te gebruiken.",
    changes: [
      "Overzicht van subbudgetten met uitgaven, resterend bedrag en voortgangsbalk.",
      "Donutdiagram met de verdeling van het maandbudget, inclusief niet-toegewezen budget.",
      "Rollover en totaal maandbudget zichtbaar, en een inkomensvoorstel op basis van eerdere maanden.",
      "Bij het verwijderen van een subbudget behouden transacties hun categorie.",
      "App, landingspagina, changelog en standaardcategorieën ook in het Engels.",
    ],
  },
  {
    id: 15,
    type: "improvement",
    date: "2026-12-29",
    title: "Slimmer budgetteren met subbudgetten",
    description:
      "Het slimme voorstel neemt bedragen van de vorige maand over, subbudgetten tonen met kleur hoe je ervoor staat en transacties zijn makkelijker te verplaatsen.",
    changes: [
      "Slim voorstel met aanpasbare bedragen uit de subbudgetten van de vorige maand.",
      "Groene rand binnen budget, rode rand bij overschrijding en een melding als er geen budget is ingesteld.",
      "Transacties kunnen naar elke uitgavencategorie worden verplaatst; de app onthoudt de keuze voor die winkel.",
      "Meer winkels en betaalomschrijvingen worden automatisch herkend.",
      "Het slimme voorstel werkt nu ook in maanden met minder dan 31 dagen.",
    ],
  },
  {
    id: 16,
    type: "improvement",
    date: "2026-12-29",
    title: "Lichte modus en themakeuze verbeterd",
    description:
      "De dashboardkaarten volgen nu de lichte modus, je themakeuze blijft bewaard en het weekbedrag klopt aan het einde van de maand.",
    changes: [
      "Transactie-analyse en de andere dashboardkaarten zijn goed leesbaar in de lichte modus.",
      "De keuze 'Systeem' blijft bewaard na herladen.",
      "Een gekozen licht of donker thema verandert niet meer mee met je apparaat.",
      "Het bedrag per week verschijnt alleen nog als er meer dan 7 dagen over zijn.",
    ],
  },
  {
    id: 17,
    type: "feature",
    date: "2027-01-01",
    title: "Spaardoelen en spaartransacties",
    description:
      "De Budget App heeft een uitgebreide spaarmodule gekregen. Maak spaardoelen aan, volg je voortgang, verplaats geld tussen spaarpotten en beheer afgesloten spaardoelen in een apart archief.",
    changes: [
      "Spaardoelen aanmaken en bewerken met doelbedrag en optionele streefdatum.",
      "Spaarsaldo en voortgang per spaardoel inzichtelijk gemaakt.",
      "Vrij sparen toegevoegd als aparte spaarpot.",
      "Geld rechtstreeks verplaatsen tussen spaardoelen.",
      "Spaartransacties bekijken en opmerkingen bewerken.",
      "Spaardoelen archiveren met behoud van de financiële geschiedenis.",
      "Resterend spaarsaldo verdelen over meerdere spaarpotten voordat een doel wordt afgesloten.",
      "Bevestigingsvenster en uitleg bij het archiveren toegevoegd.",
      "Opties om de archiveringsuitleg tijdelijk of permanent te verbergen.",
      "Apart archieftabblad voor afgesloten spaardoelen.",
      "Verbeterde navigatie en mobiele weergave.",
    ],
  },
];
