import { JWT } from 'google-auth-library';

const SHEET_ID = '1tB0SK1ADvYa8BxZPLSTItpBM6qwKKvjYrWf6MyksK-A';
const RANGE = "'SN numbers'!A11:L2000";

let cache = { data: null, time: 0 };

export default async function handler(req, res) {
  try {
    if (cache.data && Date.now() - cache.time < 5 * 60 * 1000) {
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
    const header = rows[0] || [];
    const idx = (name) => header.findIndex((h) => String(h || '').trim().toLowerCase() === name);
    const iLocation = idx('location');
    const iCabinetNum = idx('cabinet #');
    const iCabinetSN = idx('cabinet sn');
    const iProduct = idx('product');
    const iCustomer = idx('customer');
    const list = rows.slice(1)
    .map((r) => ({
      location: (r[iLocation] || '').trim(),
      cabinetNum: (r[iCabinetNum] || '').trim(),
      cabinetSN: (r[iCabinetSN] || '').trim(),
      product: (r[iProduct] || '').trim(),
      customer: (r[iCustomer] || '').trim(),
    }))
    .filter((x) => x.cabinetSN);
    cache = { data: list, time: Date.now() };
    res.status(200).json(list);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load site list', detail: String(e && e.message || e).slice(0, 400) });
  }
}
