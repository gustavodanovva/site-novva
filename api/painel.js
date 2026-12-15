const { rpc } = require('./_sb');
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return await new Promise(res => { let t = ''; req.on('data', c => t += c); req.on('end', () => { try { res(JSON.parse(t || '{}')); } catch { res({}); } }); });
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const b = await body(req);
  const r = await rpc('inst_listar', { p_senha: String(b.senha || '') });
  if (!r.ok) return res.status(401).json({ ok: false, erro: 'Senha incorreta' });
  return res.status(200).json({ ok: true, visitas: r.data || [] });
};
