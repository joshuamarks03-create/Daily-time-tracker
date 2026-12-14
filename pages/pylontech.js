import { useEffect, useRef } from 'react';
import Head from 'next/head';

const BODY_HTML = `
<div class="wrap">
<div class="nav-row">
<a href="/" class="nav-link">&larr; Time Tracker</a>
<div class="nav-title">Pylontech Site Visit Tracker</div>
</div>
<div class="sub">Log Pylontech service-report details per site visit. Export anytime in the exact report format.</div>
<div class="sync-row">
<button id="p-sync-btn" class="btn-secondary">Sync site list from Google Sheet</button>
<span id="p-sync-status" class="sync-status"></span>
</div>
<div id="loading-banner" class="loading-banner" style="display:none;">Loading saved visits...</div>

<div class="card" id="pending-card" style="display:none;">
<div class="list-head">
<div class="nav-title2">Site visits needing Pylontech info <span class="badge badge-pending" id="p-pending-count">0</span></div>
<button id="p-pending-toggle" class="btn-link">Hide</button>
</div>
<div id="p-pending-body">
<div class="sub" style="margin:0 0 12px;">Pulled from your Time Tracker site visits for this month. Fill one in to create its Pylontech record, or dismiss it if no Pylontech report is needed — neither changes the Time Tracker entry.</div>
<div class="table-scroll">
<table id="p-pending-table">
<thead>
<tr>
<th>Date</th>
<th>Client</th>
<th>Description</th>
<th></th>
</tr>
</thead>
<tbody id="p-pending-tbody"></tbody>
</table>
</div>
<div id="p-dismissed-row" class="dismissed-row" style="display:none;"></div>
</div>
</div>

<div class="card">
<div class="grid2">
<div class="field">
<label>Date</label>
<input id="p-date" type="date" />
</div>
<div class="field">
<label>Client</label>
<input id="p-client" type="text" list="p-client-list" placeholder="e.g. Pylon" />
<datalist id="p-client-list"></datalist>
</div>
<div class="field">
<label>SN Faulty Product <span class="hint">(one cabinet SN per site, from GESS)</span></label>
<input id="p-sn-faulty" type="text" list="p-sn-list" placeholder="e.g. PYOPA7202601260006" />
<datalist id="p-sn-list"></datalist>
</div>
<div class="field">
<label>Product Model</label>
<select id="p-product-model">
<option value="L260">L260</option>
<option value="L520">L520</option>
<option value="A200">A200</option>
<option value="A1000">A1000</option>
<option value="TBC">TBC</option>
<option value="Other">Other</option>
</select>
</div>
<div class="field wide">
<label>Description of the error + error cause</label>
<textarea id="p-error-desc" rows="2" placeholder="e.g. New installation - no fault"></textarea>
</div>
<div class="field wide">
<label>Description of repair process</label>
<textarea id="p-repair-desc" rows="2" placeholder="e.g. Site commissioning Herut"></textarea>
</div>
<div class="field">
<label>Functional test</label>
<input id="p-functional-test" type="text" placeholder="TBC" />
</div>
<div class="field">
<label>PY-Warranty</label>
<select id="p-warranty">
<option value="Yes">Yes</option>
<option value="No">No</option>
<option value="TBC">TBC</option>
</select>
</div>
<div class="field">
<label>Maintenance Method</label>
<input id="p-maint-method" type="text" placeholder="e.g. On-site visit" />
</div>
<div class="field">
<label>SN New Product</label>
<input id="p-sn-new" type="text" placeholder="-" />
</div>
<div class="field">
<label>RMA</label>
<input id="p-rma" type="text" placeholder="-" />
</div>
<div class="field">
<label>Station (GESS)</label>
<input id="p-station" type="text" list="p-station-list" placeholder="e.g. Herut-Geek (Netanya)" />
<datalist id="p-station-list"></datalist>
</div>
<div class="field">
<label>System installed (GESS)</label>
<input id="p-system-installed" type="text" placeholder="e.g. 250 kW / 522 kWh, 2 units" />
</div>
<div class="field">
<label>GESS commissioning date</label>
<input id="p-commissioning-date" type="date" />
</div>
<div class="field wide">
<label>Unit IDs in GESS <span class="hint">(grid connection points)</span></label>
<input id="p-unit-ids" type="text" placeholder="e.g. PYOPA7202601260006; PYOPA7202601260001" />
</div>
<div class="field">
<label>Visit type</label>
<input id="p-visit-type" type="text" placeholder="Site visit" />
</div>
</div>
<div id="p-linking-banner" class="linking-banner" style="display:none;"></div>
<div class="top-actions">
<button id="p-add-btn" class="btn-primary" disabled>Add visit</button>
<button id="p-cancel-edit-btn" class="btn-secondary" style="display:none;">Cancel edit</button>
</div>
<div id="p-status" class="status"></div>
</div>
<div class="card">
<div class="month-nav">
<button id="p-prev-month">&larr; Prev</button>
<div class="label" id="p-month-label">—</div>
<button id="p-next-month">Next &rarr;</button>
</div>
<div class="list-head">
<div class="summary">
<div class="stat"><div class="num" id="p-stat-count">0</div><div class="lbl">Visits</div></div>
<div class="stat"><div class="num" id="p-stat-clients">0</div><div class="lbl">Clients</div></div>
<div class="stat"><div class="num" id="p-stat-stations">0</div><div class="lbl">Stations</div></div>
</div>
<input id="p-search" type="text" placeholder="Filter by client, station, SN..." class="search-box" />
</div>
<div class="table-scroll">
<table id="p-table">
<thead>
<tr>
<th>Date</th>
<th>Client</th>
<th title="one cabinet SN per site, from GESS">SN Faulty Product</th>
<th>Product Model</th>
<th>Description of error + cause</th>
<th>Description of repair process</th>
<th>Functional test</th>
<th>PY-Warranty</th>
<th>Maintenance Method</th>
<th>SN New Product</th>
<th>RMA</th>
<th>Station (GESS)</th>
<th>System installed (GESS)</th>
<th>GESS commissioning date</th>
<th title="grid connection points">Unit IDs in GESS</th>
<th>Visit type</th>
<th>Source</th>
<th></th>
</tr>
</thead>
<tbody id="p-tbody"></tbody>
</table>
</div>
<div id="p-empty" class="empty" style="display:none;">No Pylontech visits logged yet.</div>
<div class="export-row">
<button id="p-export-csv">Export month as CSV (Pylontech format)</button>
<button id="p-export-all-csv">Export ALL as CSV</button>
</div>
</div>
</div>
`;
export default function Pylontech() {
  const mountRef = useRef(null);

useEffect(() => {
  const $ = (id) => document.getElementById(id);

          let visits = [];
  let allEntries = [];
  let siteList = [];
  let editingId = null;
  let linkingEntryId = null;
  let dataLoaded = false;
  let currentMonth = new Date();
  currentMonth.setDate(1);

          function fmtMonthKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function fmtMonthLabel(d) { return d.toLocaleString('en-US', { month: 'long', year: 'numeric' }); }

          const COLUMNS = [
            { key: 'date', header: 'Date' },
            { key: 'client', header: 'Client' },
            { key: 'snFaultyProduct', header: 'SN Faulty Product (one cabinet SN per site, from GESS)' },
            { key: 'productModel', header: 'Product Model' },
            { key: 'errorDescription', header: 'Description of the error + error cause' },
            { key: 'repairDescription', header: 'Description of repair process' },
            { key: 'functionalTest', header: 'Functional test' },
            { key: 'pyWarranty', header: 'PY-Warranty' },
            { key: 'maintenanceMethod', header: 'Maintenance Method' },
            { key: 'snNewProduct', header: 'SN New Product' },
            { key: 'rma', header: 'RMA' },
            { key: 'stationGess', header: 'Station (GESS)' },
            { key: 'systemInstalledGess', header: 'System installed (GESS)' },
            { key: 'gessCommissioningDate', header: 'GESS commissioning date' },
            { key: 'unitIdsGess', header: 'Unit IDs in GESS (grid connection points)' },
            { key: 'visitType', header: 'Visit type' },
            ];

          function esc(s) {
            return String(s ?? '').replace(/[&<>"']/g, (c) => ({
              '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
            }[c]));
          }

          function setStatus(msg, isError) {
            const el = $('p-status');
            if (!el) return;
            el.textContent = msg || '';
            el.style.color = isError ? '#c0392b' : 'var(--accent)';
            if (msg) setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 4000);
          }

          async function apiList() {
            const res = await fetch('/api/pylontech');
            if (!res.ok) throw new Error('Failed to load visits');
            return res.json();
          }
  async function apiEntriesList() {
    const res = await fetch('/api/entries');
    if (!res.ok) throw new Error('Failed to load time tracker entries');
    return res.json();
  }
  async function apiSiteList(refresh) {
    const res = await fetch(refresh ? '/api/sitelist?refresh=1' : '/api/sitelist');
    if (!res.ok) throw new Error('Failed to load site list');
    return res.json();
  }
  function setSyncStatus(msg, isError) {
    const el = $('p-sync-status');
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? '#c0392b' : 'var(--muted)';
  }
  function fmtSynced() {
    return 'Synced ' + new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  async function syncSiteList() {
    const btn = $('p-sync-btn');
    btn.disabled = true;
    setSyncStatus('Syncing...');
    try {
      siteList = await apiSiteList(true);
      populateStationList();
      populateClientList();
      updateSnOptions();
      setSyncStatus(fmtSynced() + ' · ' + siteList.length + ' cabinets');
    } catch (e) {
      setSyncStatus('Sync failed — site list unchanged', true);
    }
    btn.disabled = false;
  }
  function populateStationList() {
    const el = $('p-station-list');
    if (!el) return;
    const locations = [...new Set(siteList.map((s) => s.location).filter(Boolean))].sort();
    el.innerHTML = locations.map((l) => `<option value="${esc(l)}"></option>`).join('');
  }
  function populateClientList() {
    const el = $('p-client-list');
    if (!el) return;
    const customers = [...new Set(siteList.map((s) => s.customer).filter(Boolean))].sort();
    el.innerHTML = customers.map((c) => `<option value="${esc(c)}"></option>`).join('');
  }
  function updateSnOptions() {
    const el = $('p-sn-list');
    if (!el) return;
    const station = ($('p-station').value || '').trim().toLowerCase();
    const matches = station ? siteList.filter((s) => s.location.toLowerCase().includes(station)) : siteList;
    const seen = new Map();
    matches.forEach((s) => { if (/^[A-Za-z0-9]{8,}$/.test(s.cabinetSN) && !seen.has(s.cabinetSN)) seen.set(s.cabinetSN, s); });
    el.innerHTML = [...seen.values()].map((s) => {
      const label = [s.cabinetNum ? `Cabinet ${s.cabinetNum}` : null, s.product || null].filter(Boolean).join(' · ');
      return `<option value="${esc(s.cabinetSN)}" label="${esc(label)}"></option>`;
    }).join('');
  }
  const SPECS = { L260: { kw: 125, kwh: 261 }, L520: { kw: 125, kwh: 522 }, A200: { kw: 100, kwh: 204 } };
  function fmtSystem(rows) {
    const counts = {};
    let kw = 0;
    let kwh = 0;
    let kwKnown = true;
    rows.forEach((s) => {
      if (s.product) counts[s.product] = (counts[s.product] || 0) + 1;
      const sp = SPECS[s.product];
      kwh += sp ? sp.kwh : (s.kwh || 0);
      if (sp) kw += sp.kw; else kwKnown = false;
    });
    const size = [kwKnown && kw ? `${kw} kW` : '', kwh ? `${kwh} kWh` : ''].filter(Boolean).join(' / ');
    const models = Object.keys(counts).length > 1 ? ' (' + Object.entries(counts).map(([p, n]) => `${n} x ${p}`).join(' + ') + ')' : '';
    return (size ? size + ', ' : '') + `${rows.length} unit${rows.length === 1 ? '' : 's'}` + models;
  }
  function applySite(location, row) {
    const rows = siteList.filter((s) => s.location === location);
    if (!rows.length) return;
    const first = row || rows[0];
    if (!$('p-client').readOnly) {
      const customers = [...new Set(rows.map((s) => s.customer).filter(Boolean))];
      if (row && row.customer) $('p-client').value = row.customer;
      else if (customers.length === 1) $('p-client').value = customers[0];
    }
    const knownProducts = ['L260', 'L520', 'A200', 'A1000', 'TBC', 'Other'];
    $('p-product-model').value = knownProducts.includes(first.product) ? first.product : 'Other';
    $('p-system-installed').value = fmtSystem(rows);
    const dates = rows.map((s) => s.commissionedDate).filter(Boolean).sort();
    const date = (row && row.commissionedDate) || dates[0];
    if (date) $('p-commissioning-date').value = date;
  }
  function autofillFromSn() {
    const snVal = ($('p-sn-faulty').value || '').trim();
    if (!snVal) return;
    const match = siteList.find((s) => s.cabinetSN === snVal);
    if (!match) return;
    $('p-station').value = match.location;
    applySite(match.location, match);
    updateSnOptions();
  }
  function onStationInput() {
    updateSnOptions();
    if (editingId) return;
    const v = ($('p-station').value || '').trim().toLowerCase();
    const hit = v && siteList.find((s) => s.location.toLowerCase() === v);
    if (hit) applySite(hit.location, null);
  }
  async function apiCreate(payload) {
    const res = await fetch('/api/pylontech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create visit');
    return res.json();
  }
  async function apiUpdate(id, payload) {
    const res = await fetch(`/api/pylontech/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to update visit');
    return res.json();
  }
  async function apiDelete(id) {
    const res = await fetch(`/api/pylontech/${id}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 404) throw new Error('Failed to delete visit');
  }
  function readForm() {
    return {
      date: $('p-date').value,
      client: $('p-client').value.trim(),
      snFaultyProduct: $('p-sn-faulty').value.trim(),
      productModel: $('p-product-model').value,
      errorDescription: $('p-error-desc').value.trim(),
      repairDescription: $('p-repair-desc').value.trim(),
      functionalTest: $('p-functional-test').value.trim() || 'TBC',
      pyWarranty: $('p-warranty').value,
      maintenanceMethod: $('p-maint-method').value.trim(),
      snNewProduct: $('p-sn-new').value.trim() || '-',
      rma: $('p-rma').value.trim() || '-',
      stationGess: $('p-station').value.trim(),
      systemInstalledGess: $('p-system-installed').value.trim(),
      gessCommissioningDate: $('p-commissioning-date').value,
      unitIdsGess: $('p-unit-ids').value.trim(),
      visitType: $('p-visit-type').value.trim() || 'Site visit',
    };
  }

          function fillForm(v) {
            $('p-date').value = v.date || '';
            $('p-client').value = v.client || '';
            $('p-sn-faulty').value = v.snFaultyProduct || '';
            $('p-product-model').value = v.productModel || 'L260';
            $('p-error-desc').value = v.errorDescription || '';
            $('p-repair-desc').value = v.repairDescription || '';
            $('p-functional-test').value = v.functionalTest || '';
            $('p-warranty').value = v.pyWarranty || 'Yes';
            $('p-maint-method').value = v.maintenanceMethod || '';
            $('p-sn-new').value = v.snNewProduct || '';
            $('p-rma').value = v.rma || '';
            $('p-station').value = v.stationGess || '';
            $('p-system-installed').value = v.systemInstalledGess || '';
            $('p-commissioning-date').value = v.gessCommissioningDate || '';
            $('p-unit-ids').value = v.unitIdsGess || '';
            $('p-visit-type').value = v.visitType || 'Site visit';
          }

          function setLinkingBanner(entry) {
            const el = $('p-linking-banner');
            if (!entry) {
              el.style.display = 'none';
              el.textContent = '';
              return;
            }
            el.style.display = '';
            el.textContent = `Filling in Pylontech info for the Time Tracker site visit on ${entry.date} (${entry.client || 'no client'}). Date and client are pulled in read-only; saving will not change the Time Tracker entry.`;
          }

          function resetForm() {
            editingId = null;
            linkingEntryId = null;
            setLinkingBanner(null);
            $('p-date').value = new Date().toISOString().slice(0, 10);
            $('p-date').readOnly = false;
            $('p-client').value = '';
            $('p-client').readOnly = false;
            $('p-sn-faulty').value = '';
            $('p-product-model').value = 'L260';
            $('p-error-desc').value = '';
            $('p-repair-desc').value = '';
            $('p-functional-test').value = '';
            $('p-warranty').value = 'Yes';
            $('p-maint-method').value = '';
            $('p-sn-new').value = '';
            $('p-rma').value = '';
            $('p-station').value = '';
            $('p-system-installed').value = '';
            $('p-commissioning-date').value = '';
            $('p-unit-ids').value = '';
            $('p-visit-type').value = 'Site visit';
            $('p-add-btn').textContent = 'Add visit';
            $('p-cancel-edit-btn').style.display = 'none';
            updateSnOptions();
          }

          window.editPylontechVisit = function (id) {
            const v = visits.find((x) => String(x.id) === String(id));
            if (!v) return;
            resetForm();
            editingId = id;
            fillForm(v);
            updateSnOptions();
            $('p-add-btn').textContent = 'Save changes';
            $('p-cancel-edit-btn').style.display = '';
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };

          window.fillFromPylontechEntry = function (entryId) {
            const e = allEntries.find((x) => String(x.id) === String(entryId));
            if (!e) return;
            resetForm();
            linkingEntryId = entryId;
            $('p-date').value = e.date || '';
            $('p-client').value = e.client || '';
            $('p-date').readOnly = true;
            $('p-client').readOnly = true;
            $('p-repair-desc').value = e.desc || '';
            $('p-visit-type').value = 'Site visit';
            setLinkingBanner(e);
            $('p-add-btn').textContent = 'Add visit';
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };

          window.deletePylontechVisit = async function (id) {
            try {
              await apiDelete(id);
              visits = visits.filter((v) => String(v.id) !== String(id));
              if (String(editingId) === String(id)) resetForm();
              setStatus('Visit deleted');
            } catch (e) {
              setStatus('Delete failed — check your connection', true);
            }
            render();
          };

          function matchesFilter(v, q) {
            if (!q) return true;
            q = q.toLowerCase();
            return [v.client, v.stationGess, v.snFaultyProduct, v.systemInstalledGess, v.unitIdsGess]
            .some((f) => String(f || '').toLowerCase().includes(q));
          }

          function linkedEntryIds() {
            return new Set(visits.map((v) => v.sourceEntryId).filter((x) => x !== null && x !== undefined).map(String));
          }

          const DISMISS_KEY = 'pylontech_dismissed_entry_ids';
  function loadDismissed() {
    try {
      const raw = window.localStorage.getItem(DISMISS_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch (e) {
      return new Set();
    }
  }
  function saveDismissed(set) {
    try {
      window.localStorage.setItem(DISMISS_KEY, JSON.stringify([...set]));
    } catch (e) {}
  }
  let dismissedIds = loadDismissed();

          const COLLAPSE_KEY = 'pylontech_pending_collapsed';
  let pendingCollapsed = (function () {
    try { return window.localStorage.getItem(COLLAPSE_KEY) === '1'; } catch (e) { return false; }
  })();
  function setPendingCollapsed(val) {
    pendingCollapsed = val;
    try { window.localStorage.setItem(COLLAPSE_KEY, val ? '1' : '0'); } catch (e) {}
    $('p-pending-body').style.display = val ? 'none' : '';
    $('p-pending-toggle').textContent = val ? 'Show' : 'Hide';
  }
  $('p-pending-toggle').addEventListener('click', () => setPendingCollapsed(!pendingCollapsed));
  setPendingCollapsed(pendingCollapsed);

          window.dismissPylontechEntry = function (entryId) {
            dismissedIds.add(String(entryId));
            saveDismissed(dismissedIds);
            renderPending();
          };

          window.restoreDismissedPylontechEntries = function () {
            dismissedIds = new Set();
            saveDismissed(dismissedIds);
            renderPending();
          };

          function getMonthVisits() {
            const key = fmtMonthKey(currentMonth);
            return visits.filter((v) => v && typeof v.date === 'string' && v.date.slice(0, 7) === key);
          }

          function monthSiteEntries() {
            const key = fmtMonthKey(currentMonth);
            return allEntries.filter((e) => e.type === 'site' && typeof e.date === 'string' && e.date.slice(0, 7) === key);
          }

          function pendingEntries() {
            const linked = linkedEntryIds();
            return monthSiteEntries().filter((e) => !linked.has(String(e.id)) && !dismissedIds.has(String(e.id)));
          }

          function dismissedThisMonth() {
            const linked = linkedEntryIds();
            return monthSiteEntries().filter((e) => !linked.has(String(e.id)) && dismissedIds.has(String(e.id)));
          }

          function renderPending() {
            const pending = pendingEntries();
            const dismissed = dismissedThisMonth();
            const card = $('pending-card');
            const tbody = $('p-pending-tbody');
            const dismissedRow = $('p-dismissed-row');
            $('p-pending-count').textContent = pending.length;
            if (!pending.length && !dismissed.length) {
              card.style.display = 'none';
              tbody.innerHTML = '';
              return;
            }
            card.style.display = '';
            tbody.innerHTML = pending.map((e) => `
            <tr>
            <td>${esc(e.date)}</td>
            <td>${esc(e.client)}</td>
            <td class="wrap-cell">${esc(e.desc)}</td>
            <td class="row-actions">
            <button class="btn-link" onclick="window.fillFromPylontechEntry('${e.id}')">Fill in Pylontech info</button>
            <button class="btn-link" onclick="window.dismissPylontechEntry('${e.id}')">Not a Pylontech visit</button>
            </td>
            </tr>
            `).join('');
            if (dismissed.length) {
              dismissedRow.style.display = '';
              dismissedRow.innerHTML = `${dismissed.length} dismissed this month — <button class="btn-link" onclick="window.restoreDismissedPylontechEntries()">Restore</button>`;
            } else {
              dismissedRow.style.display = 'none';
              dismissedRow.innerHTML = '';
            }
          }

          function render() {
            $('p-month-label').textContent = fmtMonthLabel(currentMonth);
            const monthVisits = getMonthVisits();
            const q = ($('p-search') && $('p-search').value || '').trim();
            const filtered = monthVisits.filter((v) => matchesFilter(v, q));

  $('p-stat-count').textContent = monthVisits.length;
            $('p-stat-clients').textContent = new Set(monthVisits.map((v) => v.client).filter(Boolean)).size;
            $('p-stat-stations').textContent = new Set(monthVisits.map((v) => v.stationGess).filter(Boolean)).size;

  const tbody = $('p-tbody');
            if (!filtered.length) {
              tbody.innerHTML = '';
              $('p-empty').style.display = '';
            } else {
              $('p-empty').style.display = 'none';
              tbody.innerHTML = filtered.map((v) => `
              <tr>
              <td>${esc(v.date)}</td>
              <td>${esc(v.client)}</td>
              <td>${esc(v.snFaultyProduct)}</td>
              <td>${esc(v.productModel)}</td>
              <td class="wrap-cell">${esc(v.errorDescription)}</td>
              <td class="wrap-cell">${esc(v.repairDescription)}</td>
              <td>${esc(v.functionalTest)}</td>
              <td>${esc(v.pyWarranty)}</td>
              <td>${esc(v.maintenanceMethod)}</td>
              <td>${esc(v.snNewProduct)}</td>
              <td>${esc(v.rma)}</td>
              <td>${esc(v.stationGess)}</td>
              <td>${esc(v.systemInstalledGess)}</td>
              <td>${esc(v.gessCommissioningDate)}</td>
              <td class="wrap-cell">${esc(v.unitIdsGess)}</td>
              <td>${esc(v.visitType)}</td>
              <td>${v.sourceEntryId ? '<span class="badge">From tracker</span>' : '<span class="badge badge-manual">Manual</span>'}</td>
              <td class="row-actions">
              <button class="btn-link" onclick="window.editPylontechVisit('${v.id}')">Edit</button>
              <button class="btn-danger" onclick="window.deletePylontechVisit('${v.id}')">&times;</button>
              </td>
              </tr>
              `).join('');
            }
            renderPending();
          }

          function downloadFile(filename, content, mime) {
            const blob = new Blob([content], { type: mime });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }

          const BOM = '﻿';

          function buildCsv(list) {
            const headers = COLUMNS.map((c) => c.header);
            const rows = [headers, ...list.map((v) => COLUMNS.map((c) => v[c.key] ?? ''))];
            return BOM + rows.map((r) => r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(',')).join('\n');
          }

          $('p-export-csv').addEventListener('click', () => {
            const monthVisits = getMonthVisits();
            if (!monthVisits.length) { setStatus('Nothing to export for this month', true); return; }
            downloadFile(`pylontech-site-visits-${fmtMonthKey(currentMonth)}.csv`, buildCsv(monthVisits), 'text/csv;charset=utf-8;');
            setStatus('CSV downloaded ✓');
          });

          $('p-export-all-csv').addEventListener('click', () => {
            if (!visits.length) { setStatus('Nothing to export', true); return; }
            downloadFile('pylontech-site-visits-ALL.csv', buildCsv(visits), 'text/csv;charset=utf-8;');
            setStatus('Full export downloaded ✓');
          });

          $('p-prev-month').addEventListener('click', () => { currentMonth.setMonth(currentMonth.getMonth() - 1); render(); });
  $('p-next-month').addEventListener('click', () => { currentMonth.setMonth(currentMonth.getMonth() + 1); render(); });

          $('p-sync-btn').addEventListener('click', syncSiteList);
  $('p-search').addEventListener('input', render);
  $('p-station').addEventListener('input', onStationInput);
  $('p-sn-faulty').addEventListener('input', autofillFromSn);

          $('p-add-btn').addEventListener('click', async () => {
            if (!dataLoaded) return;
            const payload = readForm();
            if (!payload.date) { setStatus('Please pick a date', true); return; }
            if (!editingId && linkingEntryId) payload.sourceEntryId = linkingEntryId;
            $('p-add-btn').disabled = true;
            try {
              if (editingId) {
                const updated = await apiUpdate(editingId, payload);
                const idx = visits.findIndex((v) => String(v.id) === String(editingId));
                if (idx !== -1) visits[idx] = updated;
                setStatus('Visit updated ✓');
              } else {
                const created = await apiCreate(payload);
                visits.unshift(created);
                setStatus('Visit added ✓');
              }
              const savedMonth = payload.date ? payload.date.slice(0, 7) : null;
              if (savedMonth && savedMonth !== fmtMonthKey(currentMonth)) {
                currentMonth = new Date(payload.date + 'T00:00:00');
                currentMonth.setDate(1);
              }
              resetForm();
              render();
            } catch (e) {
              setStatus('Save failed — check your connection', true);
            }
            $('p-add-btn').disabled = false;
          });

          $('p-cancel-edit-btn').addEventListener('click', () => {
            resetForm();
          });
  (async function init() {
    $('loading-banner').style.display = '';
    $('p-add-btn').disabled = true;
    try {
      const [v, e, sl] = await Promise.all([apiList(), apiEntriesList().catch(() => []), apiSiteList().catch(() => null)]);
      visits = v;
      allEntries = e;
      siteList = sl || [];
      setSyncStatus(sl ? fmtSynced() + ' · ' + sl.length + ' cabinets' : 'Site list not loaded — try Sync', !sl);
    } catch (e) {
      setStatus('Could not load saved visits — check your connection', true);
      visits = [];
      allEntries = [];
      siteList = [];
    }
    dataLoaded = true;
    $('loading-banner').style.display = 'none';
    $('p-add-btn').disabled = false;
    resetForm();
    populateStationList();
    populateClientList();
    updateSnOptions();
    render();
  })();

          return () => {
            delete window.editPylontechVisit;
            delete window.deletePylontechVisit;
            delete window.fillFromPylontechEntry;
            delete window.dismissPylontechEntry;
            delete window.restoreDismissedPylontechEntries;
          };
}, []);

return (
  <>
  <Head>
  <title>Pylontech Site Visit Tracker</title>
  </Head>
  <style jsx global>{`
  :root {
  --accent: #2f6e4f;
  --accent-soft: #e7f2ec;
  --border: #e4e4e4;
  --muted: #6b6b6b;
  --danger: #c0392b;
  --bg: #f7f7f5;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1c1c1c; }
  .wrap { max-width: 1200px; margin: 0 auto; padding: 24px 18px 60px; }
  .nav-row { display: flex; align-items: center; gap: 16px; }
  .nav-link { color: var(--accent); text-decoration: none; font-size: 14px; font-weight: 600; }
  .nav-link:hover { text-decoration: underline; }
  .nav-title { font-size: 22px; font-weight: 700; }
  .nav-title2 { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .sub { color: var(--muted); font-size: 14px; margin: 6px 0 20px; }
  .loading-banner { background: #fff3cd; border: 1px solid #ffe69c; color: #7a5c00; padding: 8px 12px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
  .linking-banner { background: #e7f2ec; border: 1px solid #cfe6da; color: #1d4a33; padding: 8px 12px; border-radius: 8px; margin-top: 12px; font-size: 12.5px; }
  .dismissed-row { font-size: 12.5px; color: var(--muted); margin-top: 8px; }
  .sync-row { display: flex; align-items: center; gap: 12px; margin: -8px 0 16px; flex-wrap: wrap; }
  .sync-status { font-size: 12.5px; color: var(--muted); }
  .card { background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 18px; margin-bottom: 18px; }
  .grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px 16px; }
  .field { display: flex; flex-direction: column; gap: 4px; }
  .field.wide { grid-column: 1 / -1; }
  .field label { font-size: 12.5px; font-weight: 600; color: #333; }
  .field .hint { font-weight: 400; color: var(--muted); }
  input, select, textarea {
  border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; font-size: 14px;
  font-family: inherit; width: 100%; background: #fff; color: #1c1c1c;
  }
  input[readonly] { background: #f3f3f1; color: #555; }
  textarea { resize: vertical; }
  .top-actions { display: flex; gap: 8px; margin-top: 14px; }
  button {
  border: none; border-radius: 8px; padding: 9px 16px; font-size: 14px; font-weight: 600;
  cursor: pointer; font-family: inherit;
  }
  button:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-primary { background: var(--accent); color: #fff; }
  .btn-primary:hover { background: #275a41; }
  .btn-secondary { background: var(--accent-soft); color: var(--accent); }
  .btn-secondary:hover { background: #dcece3; }
  .status { font-size: 12.5px; color: var(--accent); height: 16px; margin-top: 8px; }
  .month-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .month-nav .label { font-weight: 700; font-size: 16px; }
  .month-nav button { background: var(--accent-soft); color: var(--accent); padding: 6px 12px; }
  .list-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
  .summary { display: flex; gap: 18px; }
  .summary .stat .num { font-size: 20px; font-weight: 700; }
  .summary .stat .lbl { font-size: 12px; color: var(--muted); }
  .search-box { max-width: 260px; }
  .table-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
  table { border-collapse: collapse; width: 100%; font-size: 12.5px; min-width: 1600px; }
  #p-pending-table { min-width: 0; }
  thead th {
  text-align: left; background: var(--accent-soft); color: var(--accent); padding: 8px 10px;
  position: sticky; top: 0; white-space: nowrap; border-bottom: 1px solid var(--border);
  }
  tbody td { padding: 8px 10px; border-bottom: 1px solid var(--border); white-space: nowrap; vertical-align: top; }
  tbody td.wrap-cell { white-space: normal; min-width: 220px; max-width: 320px; }
  tbody tr:hover { background: #fafafa; }
  .row-actions { display: flex; gap: 6px; white-space: nowrap; }
  .btn-link { background: transparent; color: var(--accent); padding: 2px 6px; font-size: 12px; }
  .btn-link:hover { text-decoration: underline; }
  .btn-danger { background: transparent; color: var(--danger); padding: 2px 6px; font-size: 14px; }
  .btn-danger:hover { text-decoration: underline; }
  .badge { background: var(--accent-soft); color: var(--accent); padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; white-space: nowrap; }
  .badge-manual { background: #f0f0f0; color: #555; }
  .badge-pending { background: #fde8d2; color: #8a4b00; }
  .empty { text-align: center; color: var(--muted); padding: 30px 0; font-size: 14px; }
  .export-row { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
  .export-row button { background: var(--accent-soft); color: var(--accent); }
  .export-row button:hover { background: #dcece3; }
  @media (max-width: 700px) {
  .grid2 { grid-template-columns: 1fr; }
  }
  `}</style>
<div ref={mountRef} dangerouslySetInnerHTML={{ __html: BODY_HTML }} />
  </>
);
}
