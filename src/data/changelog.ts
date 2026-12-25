export const changelog = [
  {
    id: 1,
    title: "Automatische backendstatus en meldingen",
    date: "2026-12-24",
    type: "improvement",
    description:
      "De applicatie controleert automatisch of de backend berijkbaar is en toont passende meldingen.",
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
];
