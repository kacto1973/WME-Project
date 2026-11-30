// SPA-Navigation, DOM-Karten, Statuswert-Diagramm und clientseitige Umfrage (Web Storage)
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

  // Clientseitige Speicherung & Auswertung der Hoenn-Trainer-Umfrage
  const STORAGE_KEY = "hoenn_umfrage_eintraege_v1";
  const ERLAUBTE_STARTER = ["Geckarbor", "Flemmli", "Hydropi"];

  function ladeEintraege() {
    try {
      const rohdaten = localStorage.getItem(STORAGE_KEY);
      const geparst = rohdaten ? JSON.parse(rohdaten) : [];
      return Array.isArray(geparst) ? geparst : [];
    } catch {
      return [];
    }
  }

  function speichereEintraege(eintraege) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(eintraege));
  }

  function setzeStatusMeldung(text, typ) {
    const statusEl = document.getElementById("umfrageStatus");
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = `formular-status ${typ || ""}`;
  }

  function validiereEintrag(daten) {
    if (!daten.trainerName.trim()) {
      return "Bitte gib einen Trainernamen ein.";
    }
    if (!ERLAUBTE_STARTER.includes(daten.starterWahl)) {
      return "Bitte wähle ein gültiges Starter-Pokémon aus.";
    }
    if (
      !Number.isInteger(daten.ordenAnzahl) ||
      daten.ordenAnzahl < 0 ||
      daten.ordenAnzahl > 8
    ) {
      return "Die Ordenanzahl muss eine ganze Zahl zwischen 0 und 8 sein.";
    }
    if (
      Number.isNaN(daten.bewertungPunkte) ||
      daten.bewertungPunkte < 1 ||
      daten.bewertungPunkte > 10
    ) {
      return "Die Bewertung muss eine Zahl zwischen 1.0 und 10.0 sein.";
    }
    if (typeof daten.ligaGeschafft !== "boolean") {
      return "Bitte gib an, ob du die Pokémon-Liga gemeistert hast.";
    }
    return null;
  }

  function aktualisiereUmfrageAnsicht(eintraege) {
    const gesamtEl = document.getElementById("statGesamt");
    const bewertungEl = document.getElementById("statBewertung");
    const ordenEl = document.getElementById("statOrden");
    const ligaQuoteEl = document.getElementById("statLigaQuote");
    const verteilungEl = document.getElementById("starterVerteilungListe");
    const listeEl = document.getElementById("eintraegeListe");

    if (
      !gesamtEl ||
      !bewertungEl ||
      !ordenEl ||
      !ligaQuoteEl ||
      !verteilungEl ||
      !listeEl
    ) {
      return;
    }

    gesamtEl.textContent = String(eintraege.length);

    if (eintraege.length === 0) {
      bewertungEl.textContent = "–";
      ordenEl.textContent = "–";
      ligaQuoteEl.textContent = "0 %";
    } else {
      const summeBewertung = eintraege.reduce(
        (acc, item) => acc + item.bewertungPunkte,
        0,
      );
      const summeOrden = eintraege.reduce(
        (acc, item) => acc + item.ordenAnzahl,
        0,
      );
      const champs = eintraege.filter((item) => item.ligaGeschafft).length;

      bewertungEl.textContent = (summeBewertung / eintraege.length).toFixed(1);
      ordenEl.textContent = (summeOrden / eintraege.length).toFixed(1);
      ligaQuoteEl.textContent = `${Math.round((champs / eintraege.length) * 100)} %`;
    }

    verteilungEl.innerHTML = "";
    ERLAUBTE_STARTER.forEach((starter) => {
      const anzahl = eintraege.filter(
        (item) => item.starterWahl === starter,
      ).length;
      const li = document.createElement("li");
      li.textContent = `${starter}: ${anzahl} ${anzahl === 1 ? "Eintrag" : "Einträge"}`;
      verteilungEl.appendChild(li);
    });

    listeEl.innerHTML = "";
    if (eintraege.length === 0) {
      const leerLi = document.createElement("li");
      leerLi.textContent = "Noch keine Einträge im Browser gespeichert.";
      listeEl.appendChild(leerLi);
      return;
    }

    [...eintraege].reverse().forEach((eintrag) => {
      const li = document.createElement("li");
      li.className = "eintrag-element";

      const zeile = document.createElement("div");
      zeile.textContent = `${eintrag.trainerName} · ${eintrag.starterWahl} · Orden: ${eintrag.ordenAnzahl}/8 · Note: ${eintrag.bewertungPunkte.toFixed(1)} · Liga: ${eintrag.ligaGeschafft ? "Ja" : "Nein"}`;
      li.appendChild(zeile);

      if (eintrag.lieblingsort) {
        const notizZeile = document.createElement("div");
        notizZeile.textContent = `Notiz: „${eintrag.lieblingsort}“`;
        li.appendChild(notizZeile);
      }

      const zeitSpan = document.createElement("span");
      zeitSpan.className = "eintrag-zeit";
      const zeitFormatiert = new Date(eintrag.gespeichertAm).toLocaleString(
        "de-DE",
      );
      zeitSpan.textContent = `Gespeichert: ${zeitFormatiert} (ID: ${eintrag.id})`;
      li.appendChild(zeitSpan);

      listeEl.appendChild(li);
    });
  }

  function initialisiereUmfrage() {
    const form = document.getElementById("hoennUmfrageForm");
    const loeschenBtn = document.getElementById("eintraegeLoeschenBtn");
    if (!form) return;

    aktualisiereUmfrageAnsicht(ladeEintraege());

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const gewaehlterRadio = form.querySelector(
        'input[name="ligaGeschafft"]:checked',
      );
      const neuerEintrag = {
        id: `entry-${Date.now()}`,
        gespeichertAm: new Date().toISOString(),
        trainerName: document.getElementById("trainerName").value,
        starterWahl: document.getElementById("starterWahl").value,
        ordenAnzahl: Number.parseInt(
          document.getElementById("ordenAnzahl").value,
          10,
        ),
        bewertungPunkte: Number.parseFloat(
          document.getElementById("bewertungPunkte").value,
        ),
        ligaGeschafft: gewaehlterRadio
          ? gewaehlterRadio.value === "true"
          : null,
        lieblingsort: document.getElementById("lieblingsort").value.trim(),
      };

      const fehler = validiereEintrag(neuerEintrag);
      if (fehler) {
        setzeStatusMeldung(fehler, "fehler");
        return;
      }

      const aktualisiert = [...ladeEintraege(), neuerEintrag];
      speichereEintraege(aktualisiert);
      aktualisiereUmfrageAnsicht(aktualisiert);

      form.reset();
      document.getElementById("ordenAnzahl").value = "0";
      document.getElementById("bewertungPunkte").value = "8.5";
      setzeStatusMeldung("Eintrag wurde lokal gespeichert.", "erfolg");
    });

    if (loeschenBtn) {
      loeschenBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        aktualisiereUmfrageAnsicht([]);
        setzeStatusMeldung("Alle lokalen Einträge wurden gelöscht.", "erfolg");
      });
    }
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
  initialisiereUmfrage();
  aktualisiereNavigation();
  window.addEventListener("scroll", aktualisiereNavigation, { passive: true });
});
