import type { OccupancyInfo } from "@/lib/occupancy";

export type Recommendation = {
  title: string;
  description: string;
};

export function buildRecommendations(
  occupancy: Pick<OccupancyInfo, "status">,
  daysUntil: number,
): Recommendation[] {
  const urgencyNote = daysUntil <= 3 ? " – Termin steht kurz bevor" : "";

  if (occupancy.status === "ROT") {
    return [
      {
        title: "Dringende Social-Kampagne",
        description: `Sofort neue Posts und Stories planen${urgencyNote}, idealerweise mit Incentives.`,
      },
      {
        title: "Visuals aktualisieren",
        description: "Frische Motive erzeugen, um Aufmerksamkeit zu steigern.",
      },
      {
        title: "Preis-/Bundle-Ideen prüfen",
        description: "Rabatte oder Upgrades andenken, falls Kapazität kritisch bleibt.",
      },
    ];
  }

  if (occupancy.status === "GELB") {
    return [
      {
        title: "Beobachten & Impulse setzen",
        description: "Ein zusätzlicher Social-Post und Reminder reichen aktuell aus.",
      },
      {
        title: "Partner einbeziehen",
        description: "Tourismus-Partner:innen kurz informieren, damit sie mitpromoten können.",
      },
    ];
  }

  return [
    {
      title: "Alles im grünen Bereich",
      description: "Keine Sofortmaßnahmen nötig – Monitoring 1x täglich reicht.",
    },
    {
      title: "Story sichern",
      description: "Bestehende Kampagne dokumentieren, um Best Practices zu sammeln.",
    },
  ];
}

