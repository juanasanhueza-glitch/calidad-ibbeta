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
  var v = sh.getRange(fila, 1, ultima - fila + 1, ncol).getDisplayValues();
  while (v.length && v[v.length - 1].every(function (c) { return c === ''; })) v.pop();
  return v;
}

function getData() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var usuario = (Session.getActiveUser().getEmail() || '').toLowerCase();
  var admin = ADMINS.indexOf(usuario) >= 0;
  return {
    admin: admin,
    reg: leer_(ss, 'REG_AC', 1, 38),          // A:AL
    bitacora: leer_(ss, 'Bitácora', 1, 6),    // A:F
    actividades: leer_(ss, 'Actividades', 1, 10), // A:J
    directorio: admin ? leer_(ss, 'Correos', 3, 10) : [],  // A3:J, solo administración
    leido: new Date().toISOString()
  };
}
