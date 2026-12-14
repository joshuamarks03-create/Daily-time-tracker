import { sql } from '@vercel/postgres';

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
  const { id } = req.query;

try {
  if (req.method === 'PUT') {
    const p = req.body || {};
    const { rows } = await sql`
    UPDATE pylontech_visits SET
    date = ${p.date},
    client = ${p.client || ''},
    sn_faulty_product = ${p.snFaultyProduct || ''},
    product_model = ${p.productModel || ''},
    error_description = ${p.errorDescription || ''},
    repair_description = ${p.repairDescription || ''},
    functional_test = ${p.functionalTest || ''},
    py_warranty = ${p.pyWarranty || 'Yes'},
    maintenance_method = ${p.maintenanceMethod || ''},
    sn_new_product = ${p.snNewProduct || ''},
    rma = ${p.rma || ''},
    station_gess = ${p.stationGess || ''},
    system_installed_gess = ${p.systemInstalledGess || ''},
    gess_commissioning_date = ${p.gessCommissioningDate || ''},
    unit_ids_gess = ${p.unitIdsGess || ''},
    visit_type = ${p.visitType || 'Site visit'}
    WHERE id = ${id}
    RETURNING *
    `;
    if (rows.length === 0) return res.status(404).json({ error: 'Visit not found' });
    return res.status(200).json(toClient(rows[0]));
  }

  if (req.method === 'DELETE') {
    const { rowCount } = await sql`DELETE FROM pylontech_visits WHERE id = ${id}`;
    if (rowCount === 0) return res.status(404).json({ error: 'Visit not found' });
    return res.status(204).end();
  }

  res.setHeader('Allow', ['PUT', 'DELETE']);
  return res.status(405).json({ error: `Method ${req.method} not allowed` });
} catch (err) {
  console.error(err);
  return res.status(500).json({ error: 'Database error', detail: String(err.message || err) });
}
}
