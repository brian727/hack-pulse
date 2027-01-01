import * as fs from "node:fs";
import * as path from "node:path";
import type { Incident } from "../types.js";

export type CountEntry = [string, number];

export interface DashboardData {
  incidents: Incident[];
  sortedIndustries: CountEntry[];
  sortedAttacks: CountEntry[];
  lastUpdated: string;
}

export function getDashboardData(): DashboardData {
  const dataPath = path.resolve("data/incidents.json");
  const incidents: Incident[] = (
    fs.existsSync(dataPath) ? JSON.parse(fs.readFileSync(dataPath, "utf8")) : []
  ).sort(
    (a: Incident, b: Incident) =>
      new Date(b.firstSeen).getTime() - new Date(a.firstSeen).getTime()
  );

  const industryCounts: Record<string, number> = {};
  const attackCounts: Record<string, number> = {};

  for (const inc of incidents) {
    industryCounts[inc.industry] = (industryCounts[inc.industry] ?? 0) + 1;
    attackCounts[inc.attackType] = (attackCounts[inc.attackType] ?? 0) + 1;
  }

  const sortedIndustries = Object.entries(industryCounts).sort(
    (a, b) => b[1] - a[1]
  );
  const sortedAttacks = Object.entries(attackCounts).sort(
    (a, b) => b[1] - a[1]
  );

  const lastUpdated = incidents[0]?.lastUpdated
    ? new Date(incidents[0].lastUpdated).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  return {
    incidents,
    sortedIndustries,
    sortedAttacks,
    lastUpdated,
  };
}
