/**
 * Panel de Avisos de Cambio (en vivo) — PL-QA-002.01
 * Lee la copia mejorada cada vez que alguien abre la página.
 * Publicar: Implementar > Nueva implementación > Aplicación web
 *   Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario de ibbeta.cl
 */
var SPREADSHEET_ID = '1Tu8rQZ--_Taii3fzkD2_kq75vNt14CeIP14San87pjQ';
// Cuentas que ven la sección de correos de seguimiento (administración del proceso).
var ADMINS = ['nombre.apellido@ibbeta.cl']; // reemplazar por la cuenta administradora

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Panel de Avisos de Cambio')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Lee una hoja desde la fila `fila` y `ncol` columnas, como texto visible (igual que en pantalla).
function leer_(ss, hoja, fila, ncol) {
  var sh = ss.getSheetByName(hoja);
  if (!sh) throw new Error('No existe la hoja "' + hoja + '"');
  var ultima = sh.getLastRow();
  if (ultima < fila) return [];
  if (!ncol) ncol = sh.getLastColumn();
  var v = sh.getRange(fila, 1, ultima - fila + 1, ncol).getDisplayValues();
  while (v.length && v[v.length - 1].every(function (c) { return c === ''; })) v.pop();
  return v;
}

// Avisos 2020-2022 desde la hoja histórica REG_2.0: [ID, Año, Estado].
function historico_(ss) {
  if (!ss.getSheetByName('REG_2.0')) return [];
  var v = leer_(ss, 'REG_2.0', 2, 4), out = [['ID', 'Año', 'Estado']];
  v.forEach(function (r) { var a = String(r[0]).trim(); if (r[3] && a >= '2020' && a <= '2022') out.push([r[3], a, r[1]]); });
  return out;
}

function getData() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var usuario = (Session.getActiveUser().getEmail() || '').toLowerCase();
  var admin = ADMINS.indexOf(usuario) >= 0;
  return {
    admin: admin,
    reg: leer_(ss, 'REG_AC', 1, 0),           // todas las columnas (incluye Tipo de cambio)
    bitacora: leer_(ss, 'Bitácora', 1, 6),    // A:F
    actividades: leer_(ss, 'Actividades', 1, 10), // A:J
    directorio: admin ? leer_(ss, 'Correos', 3, 10) : [],  // A3:J, solo administración
    historico: historico_(ss),  // REG_2.0, años 2020-2022 (antes de REG_AC)
    historial: ss.getSheetByName('Historial') ? leer_(ss, 'Historial', 1, 8) : [],
    leido: new Date().toISOString()
  };
}

/* ===== Historial mensual =====
 * guardarFotoMensual(): guarda en la hoja "Historial" el estado de cada aviso (una fila por aviso).
 * instalarHistorial(): ejecútala UNA vez desde el editor. Crea la hoja, toma la primera foto
 * y programa una foto automática el día 1 de cada mes a las 07:00.
 */
var COLS_HIST = ['Fecha foto', 'Mes', 'ID_AC', 'Estado', 'Etapa QA-002', 'Área', 'Tipo de cambio', 'Días desde apertura'];

function guardarFotoMensual() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sh = ss.getSheetByName('Historial');
  if (!sh) {
    sh = ss.insertSheet('Historial');
    sh.getRange(1, 1, 1, COLS_HIST.length).setValues([COLS_HIST]).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#1F3864');
    sh.setFrozenRows(1);
  }
  var v = leer_(ss, 'REG_AC', 1, 0);
  var h = v[0].map(function (x) { return String(x).trim(); });
  var c = function (n) { return h.indexOf(n); };
  var iId = c('ID_Registro'), iEst = c('Estado'), iEt = c('Etapa QA-002'), iAr = c('Área Responsable por Resolver'), iTipo = c('Tipo de cambio'), iAp = c('Fecha_Apertura');
  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  var tz = Session.getScriptTimeZone();
  var fecha = Utilities.formatDate(hoy, tz, 'dd/MM/yyyy');
  // La foto del día 1 representa el cierre del mes anterior.
  var ref = new Date(hoy.getTime() - (hoy.getDate() === 1 ? 86400000 : 0));
  var mes = Utilities.formatDate(ref, tz, 'yyyy-MM');
  var filas = [];
  for (var i = 1; i < v.length; i++) {
    var r = v[i]; if (!r[iId]) continue;
    var m = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/.exec(String(r[iAp] || ''));
    var dias = m ? Math.floor((hoy - new Date(+m[3], +m[2] - 1, +m[1])) / 864e5) : '';
    filas.push([fecha, mes, r[iId], r[iEst], iEt >= 0 ? r[iEt] : '', iAr >= 0 ? r[iAr] : '', iTipo >= 0 ? r[iTipo] : '', dias]);
  }
  if (filas.length) sh.getRange(sh.getLastRow() + 1, 1, filas.length, COLS_HIST.length).setValues(filas);
}

function instalarHistorial() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'guardarFotoMensual') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('guardarFotoMensual').timeBased().onMonthDay(1).atHour(7).create();
  guardarFotoMensual();
}
