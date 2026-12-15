// Supabase (chave publicável: só executa as funções inst_* liberadas ao papel anon)
const URL = process.env.INST_SUPABASE_URL || 'https://mtmzzmbrxuckmefhvhrx.supabase.co';
const KEY = process.env.INST_SUPABASE_KEY || 'sb_publishable_cn2E7jwXNJEHPPp_hh4oSg_sVPFjcVd';
async function rpc(fn, args) {
  const r = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args)
  });
  const txt = await r.text();
  return { ok: r.ok, status: r.status, data: txt ? JSON.parse(txt) : null };
}
module.exports = { rpc };
