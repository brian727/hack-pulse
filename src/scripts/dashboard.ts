import Chart from "chart.js/auto";

type CountEntry = [string, number];

function parseSeries(canvas: HTMLCanvasElement): CountEntry[] {
  return JSON.parse(canvas.dataset.series ?? "[]") as CountEntry[];
}

export function initDashboard() {
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>(".incident-card")
  );
  const clearBtn = document.getElementById("clearFilterBtn")!;
  const filterLabel = document.getElementById("activeFilterLabel")!;
  const statusButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>(".status-filter-btn")
  );

  let activeIndustry: string | null = null;
  let activeStatus = "all";

  function applyFilter() {
    let shown = 0;
    for (const card of cards) {
      const matchIndustry =
        !activeIndustry || card.dataset.industry === activeIndustry;
      const matchStatus =
        activeStatus === "all" || card.dataset.status === activeStatus;
      const show = matchIndustry && matchStatus;
      card.style.display = show ? "" : "none";
      if (show) shown++;
    }

    const parts: string[] = [];
    if (activeIndustry) parts.push(activeIndustry);
    if (activeStatus !== "all") parts.push(activeStatus.replace(/-/g, " "));

    if (parts.length > 0) {
      filterLabel.textContent = `— ${parts.join(" · ")} (${shown})`;
      clearBtn.classList.remove("hidden");
    } else {
      filterLabel.textContent = "";
      clearBtn.classList.add("hidden");
    }

    for (const btn of statusButtons) {
      const isActive = btn.dataset.statusFilter === activeStatus;
      btn.classList.toggle("border-sky-500/50", isActive);
      btn.classList.toggle("bg-sky-500/15", isActive);
      btn.classList.toggle("text-sky-200", isActive);
      btn.classList.toggle("border-slate-800", !isActive);
      btn.classList.toggle("bg-slate-900/80", !isActive);
      btn.classList.toggle("text-slate-300", !isActive);
    }
  }

  for (const btn of statusButtons) {
    btn.addEventListener("click", () => {
      activeStatus = btn.dataset.statusFilter ?? "all";
      applyFilter();
    });
  }

  clearBtn.addEventListener("click", () => {
    activeIndustry = null;
    activeStatus = "all";
    applyFilter();
  });

  const industryCtx = document.getElementById(
    "industryChart"
  ) as HTMLCanvasElement;
  const sortedIndustries = parseSeries(industryCtx);

  new Chart(industryCtx, {
    type: "bar",
    data: {
      labels: sortedIndustries.map(([label]) => label),
      datasets: [
        {
          label: "Incidents",
          data: sortedIndustries.map(([, count]) => count),
          backgroundColor: "rgba(56, 189, 248, 0.7)",
          borderColor: "rgb(56, 189, 248)",
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      onClick: (_evt: unknown, elements: { index: number }[]) => {
        const first = elements[0];
        if (first) {
          const entry = sortedIndustries[first.index];
          if (entry) {
            activeIndustry = entry[0];
            applyFilter();
          }
        }
      },
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { color: "#94a3b8", stepSize: 1 },
          grid: { color: "rgba(148, 163, 184, 0.1)" },
        },
        y: {
          ticks: { color: "#e2e8f0" },
          grid: { display: false },
        },
      },
    },
  });

  const attackCtx = document.getElementById("attackChart") as HTMLCanvasElement;
  const sortedAttacks = parseSeries(attackCtx);

  new Chart(attackCtx, {
    type: "doughnut",
    data: {
      labels: sortedAttacks.map(([label]) => label),
      datasets: [
        {
          data: sortedAttacks.map(([, count]) => count),
          backgroundColor: [
            "#f43f5e",
            "#38bdf8",
            "#f59e0b",
            "#10b981",
            "#a78bfa",
            "#f97316",
            "#22d3ee",
            "#e879f9",
            "#a3e635",
            "#64748b",
          ],
          borderColor: "#0f172a",
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#cbd5e1", boxWidth: 12, font: { size: 11 } },
        },
      },
    },
  });
}
