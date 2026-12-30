// Menambahkan kartu preview untuk link /code/ID
export default async function handler(req, res) {
  const id = String(req.query.id || '').replace(/\W/g, '');
  const origin = 'https://' + req.headers.host;
  if (req.query.raw) {
    const src = await (await fetch(origin + '/index.html')).text();
    const u = src.match(/const SB_URL='([^']*)'/)?.[1], k = src.match(/const SB_KEY='([^']*)'/)?.[1];
    const rows = u ? await (await fetch(`${u}/rest/v1/codes?id=eq.${id}&select=code`, { headers: { apikey: k } })).json() : [];
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    return res.status(rows[0] ? 200 : 404).send(rows[0]?.code ?? 'Tidak ditemukan');
  }
  let html = await (await fetch(origin + '/index.html')).text();
  const url = html.match(/const SB_URL='([^']*)'/)?.[1];
  const key = html.match(/const SB_KEY='([^']*)'/)?.[1];
  if (url) {
    const r = await fetch(`${url}/rest/v1/codes?id=eq.${id}&select=title,lang,category,og`, { headers: { apikey: key } });
    const c = (await r.json())[0];
    if (c) {
      const e = s => String(s).replace(/[&<>"]/g, x => `&#${x.charCodeAt(0)};`);
      const meta = `<meta property="og:title" content="${e(c.title)}"><meta property="og:description" content="${e(c.category)} · ${e(c.lang)} - Ryo Code"><meta property="og:image" content="${e(c.og)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${origin}/code/${id}"><meta name="twitter:card" content="summary_large_image">`;
      html = html.replace('<!--og-->', () => meta);
    }
  }
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.send(html);
}
