// Shared ELO updater — polls every 30 minutes
// Tries live sources, falls back to elo.json / Supabase

const PLAYERS = {
  dwfyre: { nick: 'dwfyre', selectors: ['#eloVal', '.elo-dwfyre'] },
  Ne0nriders: { nick: 'Ne0nriders', selectors: ['.elo-chipinsky', '[data-elo="Ne0nriders"]'] },
  eattin: { nick: 'eattin', selectors: ['.elo-eattin'] },
  donk: { nick: 'donk', selectors: ['.elo-donk'] }
};

async function fetchLiveElo(nick) {
  // Try public proxy APIs (may change; fallback is fine)
  const urls = [
    `https://api.satont.ru/faceit?nick=${encodeURIComponent(nick)}`,
    `https://corsproxy.io/?${encodeURIComponent(`https://faceitanalyser.com/api/stats/${nick}/cs2`)}`
  ];

  for (const url of urls) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) continue;
      const data = await r.json();
      // Different shapes
      if (data.elo) return { elo: data.elo, level: data.level || null };
      if (data.faceit_elo) return { elo: data.faceit_elo, level: data.skill_level || null };
      if (data.elo_rating) return { elo: data.elo_rating, level: null };
    } catch (e) { /* try next */ }
  }
  return null;
}

async function updateAllElo() {
  // 1. Try local / Supabase first (existing getPlayers if available)
  let base = {};
  if (typeof getPlayers === 'function') {
    try { base = await getPlayers(); } catch (e) {}
  } else {
    try {
      const r = await fetch('elo.json?t=' + Date.now());
      base = await r.json();
    } catch (e) {}
  }

  // 2. Overlay live values where possible
  for (const [key, p] of Object.entries(PLAYERS)) {
    const live = await fetchLiveElo(p.nick);
    const elo = live?.elo || base[key]?.elo || base[p.nick]?.elo;
    if (!elo) continue;

    p.selectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        if (el) el.textContent = elo;
      });
    });

    // Also update any element with data-elo-nick
    document.querySelectorAll(`[data-elo-nick="${p.nick}"]`).forEach(el => {
      el.textContent = elo;
    });
  }
}

// Run on load + every 30 min
updateAllElo();
setInterval(updateAllElo, 30 * 60 * 1000);
