// Supabase config — вставь свои значения после создания проекта
const SUPABASE_URL = 'https://zujlwutvmhjqdgllwgni.supabase.co';
const SUPABASE_KEY = 'sb_publishable_P0ZykJJSmt0Fvlcnltqorg_lSu3Y89S';

async function getPlayers() {
  if (SUPABASE_URL.includes('YOUR_PROJECT')) {
    // Fallback to local elo.json
    const r = await fetch('elo.json?t=' + Date.now());
    return r.json();
  }
  const r = await fetch(`${SUPABASE_URL}/rest/v1/players?select=*`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
  });
  const rows = await r.json();
  const obj = {};
  rows.forEach(p => obj[p.nick] = p);
  return obj;
}

async function updateElo(nick, newElo) {
  if (SUPABASE_URL.includes('YOUR_PROJECT')) return;
  await fetch(`${SUPABASE_URL}/rest/v1/players?nick=eq.${nick}`, {
    method: 'PATCH',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({ elo: newElo, updated_at: new Date().toISOString() })
  });
}
