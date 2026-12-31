export type Industry =
    | "Healthcare"
    | "Finance"
    | "Government"
    | "Retail"
    | "Technology"
    | "Infrastructure"
    | "Education"
    | "Manufacturing"
    | "Other";

export type AttackType =
    | 'Ransomware'
    | "Data Breach"
    | "Zero-Day"
    | "Supply Chain"
    | "Intrusion"
    | "Unknown";

export interface SourceLink {
    outlet: string;
    title: string;
    url: string;
    publishedAt: string;
}

export interface Incident {
    id: string;
    victim: string;
    summary: string;
    industry: Industry;
    attackType: AttackType;
    recordsAffected: number | null;
    firstSeen: string;
    lastUpdated: string;
    sources: SourceLink[];
}

export interface ClassificationResult {
  isIncident: boolean;
  victim: string;
  summary: string;
  industry: Industry;
  attackType: AttackType;
  recordsAffected: number | null;
  duplicateOfId: string | null;
}