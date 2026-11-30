// SPA-Navigation, DOM-Karten und Statuswert-Diagramm für Hoenn-Legenden
document.addEventListener("DOMContentLoaded", () => {
  const starterDaten = [
    {
      name: "Geckarbor",
      typ: "Pflanze",
      typKlasse: "pflanze",
      farbe: "var(--farbe-pflanze)",
      werte: [
        { label: "KP", wert: 40 },
        { label: "ANGRIFF", wert: 45 },
        { label: "VERT.", wert: 35 },
        { label: "SP.-ANG.", wert: 65 },
        { label: "SP.-VERT.", wert: 55 },
        { label: "INIT.", wert: 70 },
      ],
    },
    {
      name: "Flemmli",
      typ: "Feuer",
      typKlasse: "feuer",
      farbe: "var(--farbe-feuer)",
      werte: [
        { label: "KP", wert: 45 },
        { label: "ANGRIFF", wert: 60 },
        { label: "VERT.", wert: 40 },
        { label: "SP.-ANG.", wert: 70 },
        { label: "SP.-VERT.", wert: 50 },
        { label: "INIT.", wert: 45 },
      ],
    },
    {
      name: "Hydropi",
      typ: "Wasser",
      typKlasse: "wasser",
      farbe: "var(--farbe-wasser)",
      werte: [
        { label: "KP", wert: 50 },
        { label: "ANGRIFF", wert: 70 },
        { label: "VERT.", wert: 50 },
        { label: "SP.-ANG.", wert: 50 },
        { label: "SP.-VERT.", wert: 50 },
        { label: "INIT.", wert: 40 },
      ],
    },
  ];

  function erzeugeMobileStatusKarten() {
    const container = document.getElementById("mobileStatsContainer");
    if (!container) return;

    starterDaten.forEach((pokemon) => {
      const karte = document.createElement("article");
      karte.className = `mobile-stat-karte border-${pokemon.typKlasse}`;

      const balkenHtml = pokemon.werte
        .map((stat) => {
          const prozent = Math.min((stat.wert / 100) * 100, 100);
          return `
                    <div class="stat-balken-item">
                        <div class="stat-balken-label">
                            <span>${stat.label}</span>
                            <strong>${stat.wert}</strong>
                        </div>
                        <div class="stat-balken-hintergrund">
                            <div class="stat-balken-fuellung" style="width: ${prozent}%; background-color: ${pokemon.farbe};"></div>
                        </div>
                    </div>
                `;
        })
        .join("");

      karte.innerHTML = `
                <div class="mobile-stat-kopf">
                    <h3>${pokemon.name}</h3>
                    <span class="typ-badge badge-${pokemon.typKlasse}">${pokemon.typ}</span>
                </div>
                <div class="mobile-stat-grid">${balkenHtml}</div>
            `;

      container.appendChild(karte);
    });
  }

  // Sechseck-Netzdiagramm für Groudon, Kyogre und Rayquaza zeichnen
  function zeichneLegendenDiagramm() {
    const canvas = document.getElementById("legendenRadarCanvas");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    const mittelX = canvas.width / 2;
    const mittelY = canvas.height / 2 + 12;
    const maxRadius = 125;
    const maxWert = 150;

    const achsen = [
      "KP",
      "Angriff",
      "Verteidigung",
      "Sp.-Angriff",
      "Sp.-Verteidigung",
      "Initiative",
    ];

    const legenden = [
      {
        name: "Groudon",
        farbe: "#1d5b8c",
        werte: [100, 150, 140, 100, 90, 90],
      },
      { name: "Kyogre", farbe: "#e67e22", werte: [100, 100, 90, 150, 140, 90] },
      {
        name: "Rayquaza",
        farbe: "#1e6b34",
        werte: [105, 150, 90, 150, 90, 95],
      },
    ];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const winkelPunkt = (index, radius) => {
      const winkel = (Math.PI * 2 * index) / achsen.length - Math.PI / 2;
      return {
        x: mittelX + Math.cos(winkel) * radius,
        y: mittelY + Math.sin(winkel) * radius,
      };
    };

    // Konzentrische Sechsecke (50, 100, 150) und Skalenbeschriftung
    [50, 100, 150].forEach((stufe) => {
      const r = (stufe / maxWert) * maxRadius;
      ctx.beginPath();
      achsen.forEach((_, i) => {
        const p = winkelPunkt(i, r);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(String(stufe), mittelX - 8, mittelY - r + 4);
    });

    // Achsenlinien und Achsenbeschriftungen
    achsen.forEach((bezeichnung, i) => {
      const aussen = winkelPunkt(i, maxRadius);
      ctx.beginPath();
      ctx.moveTo(mittelX, mittelY);
      ctx.lineTo(aussen.x, aussen.y);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.stroke();

      const labelPos = winkelPunkt(i, maxRadius + 24);
      ctx.fillStyle = "#334155";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bezeichnung, labelPos.x, labelPos.y);
    });

    // Datenpolygone der drei legendären Pokémon
    legenden.forEach((pokemon) => {
      ctx.beginPath();
      pokemon.werte.forEach((wert, i) => {
        const r = (wert / maxWert) * maxRadius;
        const p = winkelPunkt(i, r);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.strokeStyle = pokemon.farbe;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }

  const sektionen = document.querySelectorAll("main .sektion");
  const navLinks = document.querySelectorAll(".nav-link");
  const schwebenderBtn = document.getElementById("schwebenderNachObenBtn");

  function aktualisiereNavigation() {
    let aktiveId = "";
    const scrollPos = window.scrollY + 140;

    sektionen.forEach((sektion) => {
      if (
        scrollPos >= sektion.offsetTop &&
        scrollPos < sektion.offsetTop + sektion.offsetHeight
      ) {
        aktiveId = sektion.id;
      }
    });

    if (
      window.innerHeight + window.scrollY >=
      document.body.offsetHeight - 20
    ) {
      aktiveId = sektionen[sektionen.length - 1].id;
    }

    navLinks.forEach((link) => {
      link.classList.toggle(
        "aktiv",
        link.getAttribute("href") === `#${aktiveId}`,
      );
    });

    schwebenderBtn.classList.toggle("sichtbar", window.scrollY > 300);
  }

  document.querySelectorAll(".btn-vorherige").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ziel = document.getElementById(btn.getAttribute("data-ziel"));
      if (ziel) ziel.scrollIntoView({ behavior: "smooth" });
    });
  });

  document
    .querySelectorAll(".btn-nach-oben, #schwebenderNachObenBtn")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

  const menueToggle = document.getElementById("menueToggle");
  const hauptNav = document.getElementById("hauptNav");
  if (menueToggle && hauptNav) {
    menueToggle.addEventListener("click", () => {
      const offen = hauptNav.classList.toggle("geoeffnet");
      menueToggle.setAttribute("aria-expanded", offen);
    });
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        hauptNav.classList.remove("geoeffnet");
        menueToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  erzeugeMobileStatusKarten();
  zeichneLegendenDiagramm();
  aktualisiereNavigation();
  window.addEventListener("scroll", aktualisiereNavigation, { passive: true });
});
