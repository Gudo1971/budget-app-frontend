import { getLang } from "./i18n";

// Display-only translation of stored names. Stored values stay unchanged,
// because matching, linking and colours depend on them.
const categories: Record<string, string> = {
  abonnementen: "Subscriptions",
  boodschappen: "Groceries",
  energie: "Energy",
  gezondheid: "Health",
  horeca: "Dining out",
  inkomen: "Income",
  kinderen: "Children",
  onbekend: "Unknown",
  overig: "Other",
  overige: "Other",
  "persoonlijke verzorging": "Personal care",
  shopping: "Shopping",
  telecom: "Telecom",
  uitjes: "Outings",
  vervoer: "Transport",
  woonkosten: "Housing costs",
};

// Only generic descriptions; brand and shop names are not translated.
const merchants: Record<string, string> = {
  apotheek: "Pharmacy",
  autoverzekering: "Car insurance",
  energieeneco: "Eneco energy",
  energievattenfall: "Vattenfall energy",
  huur: "Rent",
  "internet&tvziggo": "Ziggo internet & TV",
  kinderopvang: "Childcare",
  kindgebondenbudget: "Child budget",
  onbekend: "Unknown",
  parkeerapp: "Parking app",
  schoolbijdrage: "School contribution",
  shellbenzine: "Shell fuel",
  stadsschouwburg: "City theatre",
  telefoonkpn: "KPN phone",
  waterbedrijf: "Water company",
  wegenbelasting: "Road tax",
  werkgevernederland: "Employer Netherlands",
  "ziggointernet&tv": "Ziggo internet & TV",
  zorgverzekering: "Health insurance",
};

function translateName(names: Record<string, string>, name: string) {
  if (getLang() !== "en") return name;
  return names[name.trim().toLowerCase()] ?? name;
}

export function categoryName(name: string | null | undefined) {
  return translateName(categories, name ?? "");
}

export function merchantName(name: string | null | undefined) {
  return translateName(merchants, name ?? "");
}
