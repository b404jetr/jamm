(() => {
  "use strict";

  const MUSICIANS_KEY = "bjf_musicians";
  const SESSIONS_KEY = "bjf_sessions";

  const seedMusicians = [
    {
      id: "m1", name: "Krishal", instruments: ["Guitar"], genres: ["Rock", "Blues"],
      area: "Koramangala", level: "Advanced",
      bio: "Looking to form a band. Also play a bit of bass.",
      contact: "DM on Reddit u/Krishal10132"
    },
    {
      id: "m2", name: "Bergkamp", instruments: ["Bass Guitar", "Classical Guitar"], genres: ["Rock", "Classical"],
      area: "HSR Layout", level: "Advanced",
      bio: "Used to play bass in a band, now mostly on classical guitar.",
      contact: "DM on Reddit u/bergkamp97"
    },
    {
      id: "m3", name: "X_Jacket", instruments: ["Guitar"], genres: ["Originals", "Singer-Songwriter"],
      area: "Bangalore", level: "Advanced",
      bio: "4 years on guitar, well versed in music theory, loves writing originals.",
      contact: "DM open"
    },
    {
      id: "m4", name: "Automatic_Mistake", instruments: ["Flute"], genres: ["Indian Classical", "Fusion"],
      area: "Bangalore", level: "Intermediate",
      bio: "Flute player, happy to jam with any genre-curious folks.",
      contact: "DM open"
    },
    {
      id: "m5", name: "Sea-Set", instruments: ["Vocals"], genres: ["Indian Classical", "Classical"],
      area: "Bangalore", level: "Advanced",
      bio: "Trained vocalist, interested in classical and Indian music, looking to bond over music.",
      contact: "DM open"
    },
    {
      id: "m6", name: "LoneWolf", instruments: ["Lead Guitar"], genres: ["Blues", "Rock", "Metal"],
      area: "Bangalore", level: "Intermediate",
      bio: "Beginner-intermediate lead guitarist, into Blues, Rock and Metal. Looking for a band or weekend jams.",
      contact: "DM open"
    }
  ];

  const seedSessions = [
    {
      id: "s1",
      title: "Sunday acoustic circle",
      location: "Cubbon Park",
      date: nextWeekday(0),
      time: "17:00",
      lookingFor: "Anyone with an acoustic instrument or voice",
      description: "Casual open jam, bring whatever you play. No pressure, just vibes.",
      host: "Community meetup"
    },
    {
      id: "s2",
      title: "Rock/blues jam room session",
      location: "Jam room in Indiranagar",
      date: nextWeekday(6),
      time: "19:30",
      lookingFor: "Drummer & bassist",
      description: "Got the room booked for 2 hours, working through some blues standards and a couple originals.",
      host: "Guitarist, DM to confirm slot"
    }
  ];

  function nextWeekday(targetDay) {
    const d = new Date();
    const diff = (targetDay + 7 - d.getDay()) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().slice(0, 10);
  }

  function load(key, seed) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* fall through to seed */ }
    localStorage.setItem(key, JSON.stringify(seed));
    return seed.slice();
  }

  function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  let musicians = load(MUSICIANS_KEY, seedMusicians);
  let sessions = load(SESSIONS_KEY, seedSessions);

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function splitList(value) {
    return value
      .split(",")
      .map(v => v.trim())
      .filter(Boolean);
  }

  // ---------- Tabs ----------
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function activateTab(name) {
    tabButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.tab === name));
    tabPanels.forEach(panel => panel.classList.toggle("active", panel.id === "tab-" + name));
  }

  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-goto]");
    if (target) {
      e.preventDefault();
      activateTab(target.dataset.goto);
    }
  });

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  // ---------- Musicians ----------
  const musicianGrid = document.getElementById("musicianGrid");
  const musicianEmpty = document.getElementById("musicianEmpty");
  const musicianCount = document.getElementById("musicianCount");
  const musicianSearch = document.getElementById("musicianSearch");
  const filterInstrument = document.getElementById("filterInstrument");
  const filterGenre = document.getElementById("filterGenre");
  const filterArea = document.getElementById("filterArea");
  const clearFiltersBtn = document.getElementById("clearFilters");

  function uniqueSorted(values) {
    return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
  }

  function populateFilterOptions() {
    const instruments = uniqueSorted(musicians.flatMap(m => m.instruments));
    const genres = uniqueSorted(musicians.flatMap(m => m.genres));
    const areas = uniqueSorted(musicians.map(m => m.area));

    fillSelect(filterInstrument, instruments, "All instruments");
    fillSelect(filterGenre, genres, "All genres");
    fillSelect(filterArea, areas, "All areas");
  }

  function fillSelect(selectEl, values, placeholder) {
    const current = selectEl.value;
    selectEl.innerHTML = `<option value="">${placeholder}</option>` +
      values.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
    if (values.includes(current)) selectEl.value = current;
  }

  function renderMusicians() {
    const query = musicianSearch.value.trim().toLowerCase();
    const instrumentFilter = filterInstrument.value;
    const genreFilter = filterGenre.value;
    const areaFilter = filterArea.value;

    const filtered = musicians.filter(m => {
      const haystack = [m.name, m.area, m.bio, ...m.instruments, ...m.genres].join(" ").toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesInstrument = !instrumentFilter || m.instruments.includes(instrumentFilter);
      const matchesGenre = !genreFilter || m.genres.includes(genreFilter);
      const matchesArea = !areaFilter || m.area === areaFilter;
      return matchesQuery && matchesInstrument && matchesGenre && matchesArea;
    });

    musicianCount.textContent = `${filtered.length} musician${filtered.length === 1 ? "" : "s"} found`;
    musicianGrid.innerHTML = filtered.map(musicianCardHtml).join("");
    musicianEmpty.hidden = filtered.length !== 0;
    musicianGrid.hidden = filtered.length === 0;
  }

  function musicianCardHtml(m) {
    return `
      <article class="card musician-card">
        <h3>${escapeHtml(m.name)}</h3>
        <span class="level-badge">${escapeHtml(m.level)}</span>
        <p class="area">📍 ${escapeHtml(m.area)}</p>
        <div class="tag-row">
          ${m.instruments.map(i => `<span class="tag">${escapeHtml(i)}</span>`).join("")}
          ${m.genres.map(g => `<span class="tag genre">${escapeHtml(g)}</span>`).join("")}
        </div>
        ${m.bio ? `<p class="bio">${escapeHtml(m.bio)}</p>` : ""}
        <div class="contact-row">
          <span class="contact">${escapeHtml(m.contact)}</span>
        </div>
      </article>
    `;
  }

  [musicianSearch, filterInstrument, filterGenre, filterArea].forEach(el => {
    el.addEventListener("input", renderMusicians);
    el.addEventListener("change", renderMusicians);
  });

  clearFiltersBtn.addEventListener("click", () => {
    musicianSearch.value = "";
    filterInstrument.value = "";
    filterGenre.value = "";
    filterArea.value = "";
    renderMusicians();
  });

  // ---------- Sessions ----------
  const sessionList = document.getElementById("sessionList");
  const sessionEmpty = document.getElementById("sessionEmpty");
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  function formatTime(t) {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = ((h + 11) % 12) + 1;
    return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
  }

  function renderSessions() {
    const sorted = sessions.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    sessionList.innerHTML = sorted.map(sessionCardHtml).join("");
    sessionEmpty.hidden = sorted.length !== 0;
    sessionList.hidden = sorted.length === 0;
  }

  function sessionCardHtml(s) {
    const d = new Date(s.date + "T00:00:00");
    const isPast = d < new Date(new Date().toDateString());
    const day = isNaN(d) ? "?" : d.getDate();
    const month = isNaN(d) ? "" : MONTHS[d.getMonth()];

    return `
      <article class="session-card">
        <div class="session-date">
          <div class="day">${day}</div>
          <div class="month">${month}</div>
          <div class="time">${escapeHtml(formatTime(s.time))}</div>
        </div>
        <div class="session-body">
          <h3>${escapeHtml(s.title)}${isPast ? '<span class="past-tag">Past</span>' : ""}</h3>
          <p class="session-location">📍 ${escapeHtml(s.location)}</p>
          ${s.description ? `<p class="session-desc">${escapeHtml(s.description)}</p>` : ""}
          <div class="session-meta">
            ${s.lookingFor ? `<span><strong>Looking for:</strong> ${escapeHtml(s.lookingFor)}</span>` : ""}
            <span><strong>Contact:</strong> ${escapeHtml(s.host)}</span>
          </div>
        </div>
      </article>
    `;
  }

  // ---------- Forms ----------
  const musicianForm = document.getElementById("musicianForm");
  musicianForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("mName").value.trim();
    const instruments = splitList(document.getElementById("mInstruments").value);
    const genres = splitList(document.getElementById("mGenres").value);
    const area = document.getElementById("mArea").value.trim();
    const level = document.getElementById("mLevel").value;
    const bio = document.getElementById("mBio").value.trim();
    const contact = document.getElementById("mContact").value.trim();

    if (!name || !instruments.length || !genres.length || !area || !contact) {
      showToast("Please fill in all required fields.");
      return;
    }

    musicians.unshift({ id: uid("m"), name, instruments, genres, area, level, bio, contact });
    save(MUSICIANS_KEY, musicians);
    populateFilterOptions();
    renderMusicians();
    musicianForm.reset();
    document.getElementById("mLevel").value = "Intermediate";
    showToast(`Added ${name} to the directory!`);
    activateTab("musicians");
  });

  const sessionForm = document.getElementById("sessionForm");
  sessionForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("sTitle").value.trim();
    const location = document.getElementById("sLocation").value.trim();
    const date = document.getElementById("sDate").value;
    const time = document.getElementById("sTime").value;
    const lookingFor = document.getElementById("sLookingFor").value.trim();
    const description = document.getElementById("sDescription").value.trim();
    const host = document.getElementById("sHost").value.trim();

    if (!title || !location || !date || !time || !host) {
      showToast("Please fill in all required fields.");
      return;
    }

    sessions.unshift({ id: uid("s"), title, location, date, time, lookingFor, description, host });
    save(SESSIONS_KEY, sessions);
    renderSessions();
    sessionForm.reset();
    showToast("Jam session posted!");
    activateTab("sessions");
  });

  // ---------- Init ----------
  populateFilterOptions();
  renderMusicians();
  renderSessions();
})();
