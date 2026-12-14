import { JWT } from 'google-auth-library';

const SHEET_ID = '10DK14OkSDHMCAO1KJYMK_PdloI6k2uIa452WzHDAXeM';
const RANGE = "'SN numbers'!A1:M2000";
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

let cache = { data: null, time: 0 };

function toIsoDate(s) {
  const t = String(s || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = t.match(/^(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*\.?,?\s+(\d{4})$/);
  if (m && MONTHS[m[2].toLowerCase()]) {
    return `${m[3]}-${String(MONTHS[m[2].toLowerCase()]).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }
  const d = t.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
  if (d) return `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}`;
                                                                                           return '';
}

export default async function handler(req, res) {
  try {
    const refresh = req.query && req.query.refresh;
    if (!refresh && cache.data && Date.now() - cache.time < 5 * 60 * 1000) {
      return res.status(200).json(cache.data);
    }
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const key = (process.env.GOOGLE_PRIVATE_KEY || process.env.private_key || '').replace(/\\n/g, '\n');
    if (!email || !key) throw new Error('Google service account not configured');
    const client = new JWT({ email, key, scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'] });
    const token = await client.authorize();
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${encodeURIComponent(RANGE)}`;
    const resp = await fetch(url, { headers: { Authorization: `Bearer ${token.access_token}` } });
    if (!resp.ok) throw new Error('Sheets API error ' + resp.status + ' ' + (await resp.text()).slice(0, 300));
    const body = await resp.json();
    const rows = body.values || [];
    const h = rows.findIndex((r) => r.some((c) => String(c || '').trim().toLowerCase() === 'cabinet sn'));
    if (h < 0) throw new Error('Header row not found');
    const header = rows[h];
    const idx = (name) => header.findIndex((c) => String(c || '').trim().toLowerCase() === name);
    const iLocation = idx('location');
    const iCabinetNum = idx('cabinet #');
    const iCabinetSN = idx('cabinet sn');
    const iProduct = idx('product');
    const iCustomer = idx('customer');
    const iDate = idx('commissioned date');
    // kWh per cabinet from the summary block above the header: product, cabinet count, capacity (MWh)
  const kwhPer = {};
    rows.slice(0, h).forEach((r) => {
      const n = parseFloat(r[1]);
      const mwh = parseFloat(r[2]);
      if (r[0] && n > 0 && mwh > 0) kwhPer[String(r[0]).trim()] = Math.round((mwh * 1000) / n);
    });
    const list = rows.slice(h + 1)
    .map((r) => {
      const product = (r[iProduct] || '').trim();
      return {
        location: (r[iLocation] || '').trim(),
        cabinetNum: (r[iCabinetNum] || '').trim(),
        cabinetSN: (r[iCabinetSN] || '').trim(),
        product,
        customer: (r[iCustomer] || '').trim(),
        commissionedDate: iDate >= 0 ? toIsoDate(r[iDate]) : '',
        kwh: kwhPer[product] || 0,
      };
    })
    .filter((x) => x.cabinetSN);
    cache = { data: list, time: Date.now() };
    res.status(200).json(list);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load site list', detail: String((e && e.message) || e).slice(0, 400) });
  }
}
