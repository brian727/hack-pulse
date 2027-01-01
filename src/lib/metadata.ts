export const feedSources = [
  { name: "BleepingComputer", url: "https://www.bleepingcomputer.com/" },
  { name: "The Hacker News", url: "https://thehackernews.com/" },
  { name: "Krebs on Security", url: "https://krebsonsecurity.com/" },
];

export const attackExplainers: Record<string, string> = {
  "Ransomware":
    "Attackers lock up files or systems and demand payment to hand back the keys.",
  "Data Breach":
    "Sensitive records (emails, passwords, SSNs, or internal files) were exposed or stolen.",
  "Phishing":
    "Deceptive emails, texts, or fake logins meant to trick someone into handing over credentials.",
  "Supply Chain":
    "A compromise through a trusted third-party vendor, software library, or update pipeline.",
  "DDoS":
    "Flooding a site or server with junk traffic until it slows to a crawl or falls over.",
  "Vulnerability":
    "A known software flaw exploited before a patch was applied (or before one existed).",
  "Malware":
    "Malicious software planted to spy, steal data, or take control of a machine.",
  "Credential Stuffing":
    "Replaying leaked username/password pairs from old breaches across other sites.",
  "Zero-Day":
    "An exploit targeting a brand-new flaw before the vendor has released a fix.",
  "Intrusion":
    "Unauthorized access to a network or system where the exact entry method isn't specified.",
  "Insider Threat":
    "Access abused from inside the building—either maliciously or by accident.",
  "Other":
    "A security incident that doesn't fit neatly into the usual buckets.",
  "Unknown":
    "Attack vector not yet disclosed in the source reporting.",
};

export function getAttackExplainer(type: string): string {
  return (
    attackExplainers[type] ??
    "A reported cybersecurity incident classified from the source feed."
  );
}

export interface StatusInfo {
  label: string;
  badgeClass: string;
  dotClass: string;
  explainer: string;
}

const defaultStatus: StatusInfo = {
  label: "Confirmed",
  badgeClass: "border-rose-500/30 bg-rose-500/15 text-rose-300",
  dotClass: "bg-rose-400",
  explainer: "Verified intrusion, data exposure, or confirmed compromise.",
};

export const statusMeta: Record<string, StatusInfo> = {
  "confirmed-breach": defaultStatus,
  "suspected-compromise": {
    label: "Unconfirmed",
    badgeClass: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    dotClass: "bg-amber-400",
    explainer:
      "Unauthorized access reported, but impact or data access is still unconfirmed.",
  },
  "attempted-attack": {
    label: "Attempted",
    badgeClass: "border-sky-500/30 bg-sky-500/15 text-sky-300",
    dotClass: "bg-sky-400",
    explainer:
      "Blocked intrusion, failed campaign, or disclosed probe with no confirmed foothold.",
  },
  "vuln-in-the-wild": {
    label: "Active Vuln",
    badgeClass: "border-violet-500/30 bg-violet-500/15 text-violet-300",
    dotClass: "bg-violet-400",
    explainer:
      "Active exploitation or zero-day advisory without a confirmed victim breach.",
  },
};

export function getStatusInfo(status?: string): StatusInfo {
  return statusMeta[status ?? "confirmed-breach"] ?? defaultStatus;
}
