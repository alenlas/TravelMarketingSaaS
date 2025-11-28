export type PersonaConfig = {
  key: string;
  name: string;
  summary: string;
  tone: string;
  aiContext: string;
};

export const personas: PersonaConfig[] = [
  {
    key: "culture_adults",
    name: "Kulturinteressierte Erwachsene 30–65",
    summary:
      "Bildungsaffine Paare und Freundesgruppen, die historische Hintergründe und besondere Details schätzen.",
    tone: "Inspirierend, vertrauenswürdig, faktenreich.",
    aiContext:
      "Betone Kultur, Geschichte und besondere Einblicke. Verwende hochwertiges Vokabular, vermeide Umgangssprache.",
  },
  {
    key: "families_rhine",
    name: "Familien am Rhein (Eltern 35–50 + Kinder)",
    summary:
      "Aktive Familien, die gemeinsame Freizeit suchen und Wert auf spielerische Vermittlung legen.",
    tone: "Herzlich, erlebnisorientiert, leicht verständlich.",
    aiContext:
      "Sprich Eltern direkt an, betone Sicherheit, Spaß und bleibende Erinnerungen. Füge kindgerechte Highlights ein.",
  },
  {
    key: "wine_foodies",
    name: "Genussliebende Foodies 28–55",
    summary:
      "Reisende mit Interesse an Wein, Kulinarik und lokalen Geheimtipps.",
    tone: "Sinnlich, modern, einladend.",
    aiContext:
      "Hebe regionale Spezialitäten, Weinmomente und stimmungsvolle Bildsprache hervor. Nutze sensorische Beschreibungen.",
  },
  {
    key: "young_explorers",
    name: "Junge Entdecker:innen 20–35",
    summary:
      "Digitalaffine Städtereisende, die lebendige Stories und instagrammable Spots suchen.",
    tone: "Energisch, nahbar, visuell.",
    aiContext:
      "Nutze moderne Sprache, kurze Absätze und Call-to-Actions. Betone Social-Media-taugliche Highlights.",
  },
];

const personaMap = new Map(personas.map((persona) => [persona.key, persona]));

export function getPersonaByKey(key: string) {
  return personaMap.get(key) ?? personas[0];
}

