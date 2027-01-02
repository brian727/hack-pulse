import Chart from "chart.js/auto";

type CountEntry = [string, number];

function parseSeries(canvas: HTMLCanvasElement): CountEntry[] {
  return JSON.parse(canvas.dataset.series ?? "[]") as CountEntry[];
}

export function initDashboard() {
  Chart.defaults.devicePixelRatio = Math.max(window.devicePixelRatio || 1, 2);
  Chart.defaults.font.family =
    'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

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
      btn.classList.toggle("skeuo-pill-active", isActive);
      btn.classList.toggle("skeuo-btn", !isActive);
      btn.classList.toggle("text-stone-700", !isActive);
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
          backgroundColor: "rgba(2, 132, 199, 0.78)",
          borderColor: "rgb(3, 105, 161)",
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
          ticks: { color: "#57534e", stepSize: 1 },
          grid: { color: "rgba(28, 25, 23, 0.08)" },
        },
        y: {
          ticks: { color: "#292524" },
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
          borderColor: "#e9e6de",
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
          labels: { color: "#44403c", boxWidth: 12, font: { size: 11 } },
        },
      },
    },
  });
}
