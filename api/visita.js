const { rpc } = require('./_sb');
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord|linkedin|skype|headless|lighthouse|pingdom|curl|wget|python|vercel/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function dec(v) { try { return v ? decodeURIComponent(v) : null; } catch { return v || null; } }
function num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : null; }
function device(ua) {
  const d = /ipad|tablet/i.test(ua) ? 'Tablet' : /mobi|iphone|android/i.test(ua) ? 'Celular' : 'Computador';
  const b = /edg\//i.test(ua) ? 'Edge' : /samsungbrowser/i.test(ua) ? 'Samsung' : /instagram/i.test(ua) ? 'Instagram' : /fban|fbav/i.test(ua) ? 'Facebook' :
            /crios|chrome/i.test(ua) ? 'Chrome' : /fxios|firefox/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Outro';
  const s = /iphone|ipad|ios/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /mac os/i.test(ua) ? 'macOS' : /windows/i.test(ua) ? 'Windows' : /linux/i.test(ua) ? 'Linux' : 'Outro';
  return { d, b, s };
}
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return await new Promise(res => { let t = ''; req.on('data', c => t += c); req.on('end', () => { try { res(JSON.parse(t || '{}')); } catch { res({}); } }); });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ua = req.headers['user-agent'] || '';
  if (req.method === 'GET' && req.query && req.query.diag === '1') {
    const h = req.headers;
    const t = await rpc('inst_atualizar', { p_sessao: '00000000-0000-4000-8000-000000000000', p_tempo: 0, p_rolagem: 0 });
    return res.status(200).json({ robo: BOT.test(ua), cidade: dec(h['x-vercel-ip-city']), estado: h['x-vercel-ip-country-region'] || null,
      pais: h['x-vercel-ip-country'] || null, lat: h['x-vercel-ip-latitude'] || null, banco: t.status });
  }
  if (BOT.test(ua)) return res.status(204).end();
  const b = req.method === 'POST' ? await body(req) : (req.query || {});
  const sessao = String(b.s || '');
  if (!UUID.test(sessao)) return res.status(400).json({ ok: false });
  try {
    if (b.a === 'ping') {
      await rpc('inst_atualizar', { p_sessao: sessao, p_tempo: parseInt(b.t) || 0, p_rolagem: parseInt(b.r) || 0 });
    } else {
      const h = req.headers, dv = device(ua);
      let origem = null; try { origem = b.ref ? new URL(b.ref).hostname : null; } catch {}
      await rpc('inst_registrar', {
        p_sessao: sessao,
        p_cidade: dec(h['x-vercel-ip-city']), p_estado: dec(h['x-vercel-ip-country-region']), p_pais: h['x-vercel-ip-country'] || null,
        p_lat: num(h['x-vercel-ip-latitude']), p_lon: num(h['x-vercel-ip-longitude']),
        p_dispositivo: dv.d, p_navegador: dv.b, p_sistema: dv.s, p_origem: origem, p_pagina: String(b.p || '/institucional').slice(0, 120)
      });
    }
    return res.status(204).end();
  } catch (e) { return res.status(204).end(); }
};
