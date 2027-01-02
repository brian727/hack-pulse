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
  badgeClass: "border-rose-300 bg-rose-50 text-rose-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
  dotClass: "bg-rose-500",
  explainer: "Verified intrusion, data exposure, or confirmed compromise.",
};

export const statusMeta: Record<string, StatusInfo> = {
  "confirmed-breach": defaultStatus,
  "suspected-compromise": {
    label: "Unconfirmed",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
    dotClass: "bg-amber-500",
    explainer:
      "Unauthorized access reported, but impact or data access is still unconfirmed.",
  },
  "attempted-attack": {
    label: "Attempted",
    badgeClass: "border-sky-300 bg-sky-50 text-sky-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
    dotClass: "bg-sky-500",
    explainer:
      "Blocked intrusion, failed campaign, or disclosed probe with no confirmed foothold.",
  },
  "vuln-in-the-wild": {
    label: "Active Vuln",
    badgeClass: "border-violet-300 bg-violet-50 text-violet-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
    dotClass: "bg-violet-500",
    explainer:
      "Active exploitation or zero-day advisory without a confirmed victim breach.",
  },
};

export function getStatusInfo(status?: string): StatusInfo {
  return statusMeta[status ?? "confirmed-breach"] ?? defaultStatus;
}
