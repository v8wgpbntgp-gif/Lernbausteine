/**
 * Auswertung der Schülerumfrage „Lernmodul Stammbaumanalyse“
 * Einrichtung: Google-Tabelle anlegen → Erweiterungen → Apps Script → diesen Code einfügen,
 * LEHRER_SCHLUESSEL ändern, dann Bereitstellen → Neue Bereitstellung → Web-App
 * (Ausführen als: Ich, Zugriff: Jeder). Die angezeigte URL ist der ENDPOINT.
 */
const LEHRER_SCHLUESSEL = 'HIER-EIGENES-PASSWORT-EINTRAGEN';
const BLATT = 'Antworten';

function blatt_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(BLATT) || ss.insertSheet(BLATT);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Schutz vor Formeln in Freitext (z. B. "=..." wird sonst als Formel ausgeführt)
function sicher_(v) {
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const daten = JSON.parse(e.postData.contents);
    const a = daten.answers || {};
    const zeile = { eingang: new Date(), id: String(daten.id || '').slice(0, 64), version: daten.v || 1 };
    Object.keys(a).forEach(function (k) {
      const v = a[k];
      zeile[k] = Array.isArray(v) ? v.join(' | ') : (typeof v === 'string' ? v.slice(0, 1000) : v);
    });
    const sh = blatt_();
    let kopf = sh.getLastRow() > 0 ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (!kopf.length) kopf = ['eingang', 'id', 'version'];
    Object.keys(zeile).forEach(function (k) { if (kopf.indexOf(k) < 0) kopf.push(k); });
    sh.getRange(1, 1, 1, kopf.length).setValues([kopf]);
    sh.appendRow(kopf.map(function (k) { return zeile[k] === undefined ? '' : sicher_(zeile[k]); }));
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (!e.parameter.key || e.parameter.key !== LEHRER_SCHLUESSEL) {
    return json_({ ok: false, fehler: 'Falscher Schlüssel' });
  }
  const werte = blatt_().getDataRange().getValues();
  if (werte.length < 2) return json_({ ok: true, rows: [] });
  const kopf = werte[0];
  const rows = werte.slice(1).map(function (r) {
    const o = {};
    kopf.forEach(function (k, i) {
      let v = r[i];
      if (v instanceof Date) v = v.toISOString();
      if (typeof v === 'string' && v.charAt(0) === "'") v = v.slice(1);
      o[k] = v;
    });
    return o;
  });
  return json_({ ok: true, rows: rows });
}
