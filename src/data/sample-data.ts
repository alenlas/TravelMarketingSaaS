import { ChatRole, MarketingChannel, MarketingLanguage } from "@prisma/client";

export type SeedMarketingPackage = {
  channel: MarketingChannel;
  language: MarketingLanguage;
  headline: string;
  teaser: string;
  longText: string;
  socialCaptions: string[];
  imageUrl?: string;
};

export type SeedChatMessage = {
  role: ChatRole;
  content: string;
};

export type SeedBookingPoint = {
  recordedAt: string;
  bookedCount: number;
};

export type SeedTour = {
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  startTime: string;
  meetingPoint?: string;
  capacity: number;
  bookedCount: number;
  personaKey: string;
  marketingPackages?: SeedMarketingPackage[];
  chatMessages?: SeedChatMessage[];
  bookingHistory?: SeedBookingPoint[];
};

export const sampleTours: SeedTour[] = [
  {
    slug: "altstadt-und-festung",
    title: "Altstadt & Festung Ehrenbreitstein bei Sonnenaufgang",
    shortDescription:
      "Intime Führung durch die Gassen der Koblenzer Altstadt mit exklusivem Zugang zur Festung.",
    longDescription:
      "Diese morgendliche Premium-Tour verbindet die schönsten Aussichten Koblenz’ mit lebendigen Geschichten aus der UNESCO-Welterbe-Region Oberes Mittelrheintal. Nach einem Spaziergang durch die Altstadt nehmen wir die Seilbahn zur Festung Ehrenbreitstein und genießen Kaffee mit Blick auf das Deutsche Eck.",
    startTime: "2025-01-18T08:30:00+01:00",
    meetingPoint: "Jesuitenplatz, vor der Tourist-Info",
    capacity: 28,
    bookedCount: 9,
    personaKey: "culture_adults",
    marketingPackages: [
      {
        channel: MarketingChannel.SOCIAL_MEDIA,
        language: MarketingLanguage.DE,
        headline: "Goldener Morgen über Koblenz",
        teaser:
          "Sichere dir deinen Platz für die exklusivste Morgenrunde durch Altstadt & Festung.",
        longText:
          "Starte mit uns in einen goldenen Morgen über Koblenz: Durchstreife die noch ruhigen Gassen der Altstadt, fahre anschließend mit der Seilbahn zur Festung Ehrenbreitstein und genieße dort einen wärmenden Kaffee mit Blick aufs Deutsche Eck. Unsere Guides teilen lebendige Anekdoten und öffnen dir Türen zu versteckten Details, die du alleine nicht entdecken würdest.",
        socialCaptions: [
          "Altstadt-Vibes + Festungsblick = dein wohl schönster Morgenstart in Koblenz!",
          "Noch Plätze frei für Frühaufsteher:innen mit Kulturhunger – jetzt buchen.",
          "Sonnenaufgang, Seilbahn, Storytelling: Lass Koblenz auf dich wirken.",
        ],
        imageUrl:
          "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    chatMessages: [
      {
        role: ChatRole.USER,
        content:
          "Bitte betone den besonderen Blick auf das Deutsche Eck noch stärker.",
      },
      {
        role: ChatRole.ASSISTANT,
        content:
          "Ich habe den Abschnitt zur Aussicht ergänzt und stärker emotionalisiert.",
      },
    ],
    bookingHistory: [
      { recordedAt: "2025-01-05", bookedCount: 4 },
      { recordedAt: "2025-01-08", bookedCount: 6 },
      { recordedAt: "2025-01-12", bookedCount: 8 },
      { recordedAt: "2025-01-16", bookedCount: 9 },
    ],
  },
  {
    slug: "wein-und-genuss",
    title: "Wein & Genuss am Deutschen Eck",
    shortDescription:
      "Abendliche Weinprobe mit Geschichten rund um das Deutsche Eck und regionale Produzent:innen.",
    longDescription:
      "Gemeinsam spazieren wir durch die Uferpromenade und probieren anschließend drei ausgewählte Mittelrhein-Weine in einer privaten Location. Unser Sommelier erzählt Insider-Stories zu Winzerfamilien, Food-Pairings und neuen Genuss-Trends aus der Region.",
    startTime: "2025-01-24T18:00:00+01:00",
    meetingPoint: "Eingang Rhein-Mosel-Halle",
    capacity: 36,
    bookedCount: 22,
    personaKey: "wine_foodies",
    marketingPackages: [
      {
        channel: MarketingChannel.NEWSLETTER,
        language: MarketingLanguage.DE,
        headline: "Ein Abend voller Mittelrhein-Aromen",
        teaser:
          "Exklusive Weinprobe mit Blick auf das Deutsche Eck – limitiert auf 36 Plätze.",
        longText:
          "Genieße einen sinnlichen Abend zwischen Rhein und Mosel: Wir führen dich an die schönsten Spots rund ums Deutsche Eck und verkosten anschließend drei rare Mittelrhein-Weine – begleitet von passenden Häppchen und Insider-Stories unseres Sommeliers. Ideal für Genussmenschen, Freundeskreise und kleine Teams, die sich etwas Besonderes gönnen möchten.",
        socialCaptions: [
          "Wo Rhein & Mosel sich umarmen, wartet dein neues Lieblingsglas.",
          "Mittelrhein-Weine + private Location + Storytelling = Genuss hoch drei.",
        ],
        imageUrl:
          "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    bookingHistory: [
      { recordedAt: "2025-01-05", bookedCount: 12 },
      { recordedAt: "2025-01-10", bookedCount: 17 },
      { recordedAt: "2025-01-15", bookedCount: 20 },
      { recordedAt: "2025-01-20", bookedCount: 22 },
    ],
  },
  {
    slug: "familienzeit-rhein",
    title: "Familienzeit am Rhein – Spurensuche im Schloss Stolzenfels",
    shortDescription:
      "Interaktive Familienführung mit kreativen Aufgaben und Rheinblick.",
    longDescription:
      "Diese Tour richtet sich an Familien mit Kindern zwischen 6 und 12 Jahren. Gemeinsam entdecken wir Schloss Stolzenfels, lösen Rätsel rund um Ritter, Prinzessinnen und Rheinlegenden und basteln kleine Erinnerungen zum Mitnehmen.",
    startTime: "2025-01-26T11:00:00+01:00",
    meetingPoint: "Busparkplatz Schloss Stolzenfels",
    capacity: 32,
    bookedCount: 27,
    personaKey: "families_rhine",
    marketingPackages: [
      {
        channel: MarketingChannel.SOCIAL_MEDIA,
        language: MarketingLanguage.DE,
        headline: "Familienabenteuer im Schloss",
        teaser:
          "Interaktive Rätsel, Rheinblick und Erinnerungen für Groß & Klein.",
        longText:
          "Packt eure Entdeckerlaune ein! Im Schloss Stolzenfels warten geheimnisvolle Hinweise, knifflige Rätsel und kreative Mini-Workshops auf neugierige Familien. Unsere Guides holen Kinder auf Augenhöhe ab, während Eltern neue Perspektiven auf das UNESCO-Welterbe gewinnen.",
        socialCaptions: [
          "Team Familie auf Mission #SchlossStolzenfels – wer löst das nächste Rätsel?",
          "Perfekt für neugierige Kids: Rheinblick, Ritterstories und kreative Momente.",
        ],
        imageUrl:
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    bookingHistory: [
      { recordedAt: "2025-01-08", bookedCount: 15 },
      { recordedAt: "2025-01-12", bookedCount: 18 },
      { recordedAt: "2025-01-16", bookedCount: 24 },
      { recordedAt: "2025-01-20", bookedCount: 27 },
    ],
  },
  {
    slug: "streetart-night",
    title: "Street-Art & Nightlife – Koblenz nach Sonnenuntergang",
    shortDescription:
      "Trendige Abendtour durch kreative Hotspots mit abschließendem Drink.",
    longDescription:
      "Wir zeigen dir Koblenz von seiner urbanen Seite: farbenfrohe Murals, Pop-up-Galerien und Lieblingsbars der Guides. Die Tour endet mit einem Signature-Drink in einer Rooftop-Bar – perfekt für Content-Creator:innen und junge Städtereisende.",
    startTime: "2025-01-30T20:00:00+01:00",
    meetingPoint: "Hauptbahnhof, Ausgang Süd",
    capacity: 40,
    bookedCount: 31,
    personaKey: "young_explorers",
    marketingPackages: [
      {
        channel: MarketingChannel.SOCIAL_MEDIA,
        language: MarketingLanguage.EN,
        headline: "Koblenz After Dark",
        teaser:
          "Bold murals, rooftop vibes and the city’s freshest night stories.",
        longText:
          "Follow our guides through Koblenz’ creative quarter, capture neon-lit murals, meet local artists and wrap the night with a handcrafted drink above the skyline. Perfect for young travelers who collect memories for their feeds.",
        socialCaptions: [
          "Swipe-worthy murals + rooftop drink? Koblenz delivers.",
          "Nighttime city vibes for your next reel – limited spots available.",
        ],
        imageUrl:
          "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    bookingHistory: [
      { recordedAt: "2025-01-05", bookedCount: 18 },
      { recordedAt: "2025-01-10", bookedCount: 22 },
      { recordedAt: "2025-01-15", bookedCount: 27 },
      { recordedAt: "2025-01-22", bookedCount: 31 },
    ],
  },
];

