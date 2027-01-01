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
    | "Ransomware"
    | "Data Breach"
    | "Phishing"
    | "Supply Chain"
    | "DDoS"
    | "Zero-Day"
    | "Vulnerability"
    | "Malware"
    | "Credential Stuffing"
    | "Intrusion"
    | "Insider Threat"
    | "Other"
    | "Unknown";

export type IncidentStatus =
    | "confirmed-breach"
    | "suspected-compromise"
    | "attempted-attack"
    | "vuln-in-the-wild"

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
    status: IncidentStatus;
}

export interface ClassificationResult {
  isIncident: boolean;
  victim: string;
  summary: string;
  industry: Industry;
  attackType: AttackType;
  status: IncidentStatus;
  recordsAffected: number | null;
  duplicateOfId: string | null;
}