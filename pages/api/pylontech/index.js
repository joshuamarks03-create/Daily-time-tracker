import { sql } from '@vercel/postgres';

async function ensureTable() {
  await sql`
  CREATE TABLE IF NOT EXISTS pylontech_visits (
  id SERIAL PRIMARY KEY,
  source_entry_id INTEGER,
  date TEXT NOT NULL,
  client TEXT,
  sn_faulty_product TEXT,
  product_model TEXT,
  error_description TEXT,
  repair_description TEXT,
  functional_test TEXT,
  py_warranty TEXT,
  maintenance_method TEXT,
  sn_new_product TEXT,
  rma TEXT,
  station_gess TEXT,
  system_installed_gess TEXT,
  gess_commissioning_date TEXT,
  unit_ids_gess TEXT,
  visit_type TEXT,
  created_at TIMESTAMP DEFAULT NOW()
  )
  `;
}

function toClient(r) {
  return {
    id: r.id,
    sourceEntryId: r.source_entry_id,
    date: r.date,
    client: r.client,
    snFaultyProduct: r.sn_faulty_product,
    productModel: r.product_model,
    errorDescription: r.error_description,
    repairDescription: r.repair_description,
    functionalTest: r.functional_test,
    pyWarranty: r.py_warranty,
    maintenanceMethod: r.maintenance_method,
    snNewProduct: r.sn_new_product,
    rma: r.rma,
    stationGess: r.station_gess,
    systemInstalledGess: r.system_installed_gess,
    gessCommissioningDate: r.gess_commissioning_date,
    unitIdsGess: r.unit_ids_gess,
    visitType: r.visit_type,
  };
}

export default async function handler(req, res) {
  try {
    await ensureTable();

  if (req.method === 'GET') {
    const { rows } = await sql`SELECT * FROM pylontech_visits ORDER BY date DESC, id DESC`;
    return res.status(200).json(rows.map(toClient));
  }

  if (req.method === 'POST') {
    const p = req.body || {};
    const { rows } = await sql`
    INSERT INTO pylontech_visits (
    source_entry_id, date, client, sn_faulty_product, product_model,
    error_description, repair_description, functional_test, py_warranty,
    maintenance_method, sn_new_product, rma, station_gess,
    system_installed_gess, gess_commissioning_date, unit_ids_gess, visit_type
    )
    VALUES (
    ${p.sourceEntryId ?? null}, ${p.date}, ${p.client || ''}, ${p.snFaultyProduct || ''}, ${p.productModel || ''},
    ${p.errorDescription || ''}, ${p.repairDescription || ''}, ${p.functionalTest || ''}, ${p.pyWarranty || 'Yes'},
    ${p.maintenanceMethod || ''}, ${p.snNewProduct || ''}, ${p.rma || ''}, ${p.stationGess || ''},
    ${p.systemInstalledGess || ''}, ${p.gessCommissioningDate || ''}, ${p.unitIdsGess || ''}, ${p.visitType || 'Site visit'}
    )
    RETURNING *
    `;
    return res.status(201).json(toClient(rows[0]));
  }

  res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error', detail: String(err.message || err) });
  }
}
