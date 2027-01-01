import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import Parser from "rss-parser";
import { GoogleGenAI, Type } from "@google/genai";
import type {
  ClassificationResult,
  Incident,
  IncidentStatus,
  SourceLink,
} from "./types.js";

const DATA_PATH = path.resolve("data/incidents.json");

const VALID_STATUSES: ReadonlySet<IncidentStatus> = new Set([
  "confirmed-breach",
  "suspected-compromise",
  "attempted-attack",
  "vuln-in-the-wild",
]);

const STATUS_RANK: Record<IncidentStatus, number> = {
  "attempted-attack": 1,
  "vuln-in-the-wild": 2,
  "suspected-compromise": 3,
  "confirmed-breach": 4,
};

function isIncidentStatus(value: unknown): value is IncidentStatus {
  return typeof value === "string" && VALID_STATUSES.has(value as IncidentStatus);
}
  
const FEEDS = [
  { outlet: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/" },
  { outlet: "The Record", url: "https://therecord.media/feed" },
  { outlet: "Dark Reading", url: "https://www.darkreading.com/rss.xml" },
  { outlet: "SecurityWeek", url: "https://feeds.feedburner.com/Securityweek" },
];

const ai = new GoogleGenAI({});
const parser = new Parser({ timeout: 15_000 });

async function loadIncidents(): Promise<Incident[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    return JSON.parse(raw) as Incident[];
  } catch {
    return [];
  }
}

function collectKnownUrls(incidents: Incident[]): Set<string> {
  const urls = new Set<string>();
  for (const inc of incidents) {
    for (const src of inc.sources) urls.add(src.url);
  }
  return urls;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 4): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const status = (err as { status?: number }).status;
      const isRetryable = status === 503 || status === 429 || status === 500;

      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }

      const message = (err as { message?: string }).message ?? "";
      const retryMatch = message.match(/retry in (\d+(?:\.\d+)?)s/i);
      const delayMs =
        status === 429
          ? retryMatch
            ? Math.ceil(Number(retryMatch[1]) * 1_000) + 1_000
            : 60_000
          : 2_000 * 2 ** (attempt - 1); // 2s, 4s, 8s
      console.warn(
        `API ${status} (attempt ${attempt}/${maxAttempts}). Retrying in ${delayMs / 1000}s...`
      );
      await sleep(delayMs);
    }
  }
  throw new Error("Retry loop exited unexpectedly");
}

async function classifyItem(
  item: SourceLink & { snippet: string },
  recentIncidents: Pick<Incident, "id" | "victim" | "attackType" | "firstSeen">[]
): Promise<ClassificationResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: [
              "Classify this cybersecurity news item.",
              "Set isIncident=false for opinion pieces, buying guides, generic tips, earnings reports, or unexploited advisory roundups.",
              "If it describes the same breach/attack as an entry in RECENT_INCIDENTS, return its id in duplicateOfId.",
              `Classify "status" strictly as one of:
                - "confirmed-breach": verified intrusion, data exposure, or confirmed compromise
                - "suspected-compromise": unauthorized access reported, but impact/data access is unconfirmed or under investigation (e.g., vendor says "no evidence of misuse yet")
                - "attempted-attack": blocked intrusion, failed campaign, or disclosed probe with no confirmed foothold
                - "vuln-in-the-wild": active exploitation or zero-day advisory not tied to a confirmed victim breach
                Do NOT label "potential access", "suspected exposure", or "no evidence of misuse" as "confirmed-breach".`,
              `RECENT_INCIDENTS: ${JSON.stringify(recentIncidents)}`,
              `ARTICLE: ${JSON.stringify(item)}`,
            ].join("\n\n"),
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: [
          "isIncident",
          "victim",
          "summary",
          "industry",
          "attackType",
          "status",
          "recordsAffected",
          "duplicateOfId",
        ],
        properties: {
          isIncident: { type: Type.BOOLEAN },
          victim: { type: Type.STRING },
          summary: { type: Type.STRING },
          industry: {
            type: Type.STRING,
            enum: [
              "Healthcare",
              "Finance",
              "Government",
              "Retail",
              "Technology",
              "Infrastructure",
              "Education",
              "Manufacturing",
              "Other",
            ],
          },
          attackType: {
            type: Type.STRING,
            enum: [
              "Ransomware",
              "Data Breach",
              "Phishing",
              "Supply Chain",
              "DDoS",
              "Zero-Day",
              "Vulnerability",
              "Malware",
              "Credential Stuffing",
              "Intrusion",
              "Insider Threat",
              "Other",
              "Unknown",
            ],
          },
          status: {
            type: Type.STRING,
            enum: [
              "confirmed-breach",
              "suspected-compromise",
              "attempted-attack",
              "vuln-in-the-wild",
            ],
          },
          recordsAffected: { type: Type.INTEGER, nullable: true },
          duplicateOfId: { type: Type.STRING, nullable: true },
        },
      },
    },
  });

  if (!response.text) {
    throw new Error(`Empty Gemini response for ${item.url}`);
  }
  return JSON.parse(response.text) as ClassificationResult;
}

async function reclassifyExisting(incidents: Incident[]) {
  console.log(`Reclassifying ${incidents.length} existing incidents...`);
  for (const [idx, inc] of incidents.entries()) {
    const primary = inc.sources[0];
    const item = {
      outlet: primary?.outlet ?? "Unknown",
      title: primary?.title ?? inc.victim,
      url: primary?.url ?? "",
      publishedAt: inc.firstSeen,
      snippet: inc.summary,
    };

    const result = await withRetry(() => classifyItem(item, []));
    inc.attackType = result.attackType;
    inc.industry = result.industry;
    inc.status = isIncidentStatus(result.status)
      ? result.status
      : "confirmed-breach";

    console.log(
      `[${idx + 1}/${incidents.length}] ${inc.victim} -> ${inc.status} | ${inc.attackType}`
    );
    await sleep(4_500);
  }

  await fs.writeFile(DATA_PATH, JSON.stringify(incidents, null, 2) + "\n", "utf8");
  console.log(`Updated ${incidents.length} incidents in ${DATA_PATH}.`);
}

async function run() {
  const incidents = await loadIncidents();
  if (process.argv.includes("--reclassify")) {
    await reclassifyExisting(incidents);
    return;
  }
  const knownUrls = collectKnownUrls(incidents);
  const candidates: (SourceLink & { snippet: string })[] = [];

  for (const feed of FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url);
      for (const entry of (parsed.items ?? []).slice(0, 15)) {
        const url = entry.link?.trim();
        if (!url || knownUrls.has(url)) continue;
        candidates.push({
          outlet: feed.outlet,
          title: (entry.title ?? "").trim(),
          url,
          publishedAt: entry.isoDate ?? entry.pubDate ?? new Date().toISOString(),
          snippet: (entry.contentSnippet ?? entry.summary ?? "").slice(0, 500),
        });
      }
    } catch (err) {
      console.warn(`Feed failed (${feed.outlet}):`, (err as Error).message);
    }
  }

  console.log(`Found ${candidates.length} new RSS items.`);

  for (const item of candidates.slice(0, 20)) {
    const recentCompact = incidents.slice(0, 60).map((i) => ({
      id: i.id,
      victim: i.victim,
      attackType: i.attackType,
      firstSeen: i.firstSeen,
    }));

    const result = await withRetry(() => classifyItem(item, recentCompact));
    await sleep(4_500); // Stay under the 15 RPM free-tier limit
    if (!result.isIncident) continue;

    const status: IncidentStatus = isIncidentStatus(result.status)
      ? result.status
      : "confirmed-breach";

    const sourceLink: SourceLink = {
      outlet: item.outlet,
      title: item.title,
      url: item.url,
      publishedAt: item.publishedAt,
    };

    const existing = result.duplicateOfId
      ? incidents.find((i) => i.id === result.duplicateOfId)
      : undefined;

    if (existing) {
      existing.sources.push(sourceLink);
      existing.lastUpdated = new Date().toISOString();
      if (existing.recordsAffected == null && result.recordsAffected != null) {
        existing.recordsAffected = result.recordsAffected;
      }
      if (!existing.status || STATUS_RANK[status] > STATUS_RANK[existing.status]) {
        existing.status = status;
      }
    } else {
      incidents.unshift({
        id: crypto.randomUUID().slice(0, 8),
        victim: result.victim || "Unknown Organization",
        summary: result.summary,
        industry: result.industry,
        attackType: result.attackType,
        status,
        recordsAffected: result.recordsAffected,
        firstSeen: item.publishedAt,
        lastUpdated: new Date().toISOString(),
        sources: [sourceLink],
      });
    }
  }

  incidents.sort(
    (a, b) => new Date(b.firstSeen).getTime() - new Date(a.firstSeen).getTime()
  );
  await fs.writeFile(DATA_PATH, JSON.stringify(incidents, null, 2) + "\n", "utf8");
  console.log(`Saved ${incidents.length} total incidents to ${DATA_PATH}.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});