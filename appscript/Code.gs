/**
 * Ajal — Google Apps Script Backend
 * Main Router: doGet (READ) & doPost (CREATE/UPDATE/DELETE)
 *
 * Spreadsheet harus memiliki sheet: Guru, Kelas, Mapel, JTM
 */

const SPREADSHEET_ID = ''; // ← Isi dengan ID Google Spreadsheet Anda

function getSpreadsheet() {
  if (SPREADSHEET_ID) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * GET Handler
 * Params: ?sheet=guru|kelas|mapel|jtm
 */
function doGet(e) {
  try {
    const sheetName = (e.parameter.sheet || '').toLowerCase();

    // Jika parameter sheet adalah 'all' atau kosong, ambil semua sheet sekaligus
    if (sheetName === 'all' || !sheetName) {
      const allData = {
        guru: readSheet('guru'),
        kelas: readSheet('kelas'),
        mapel: readSheet('mapel'),
        jtm: readSheet('jtm')
      };
      return jsonResponse({ success: true, data: allData });
    }

    const validSheets = ['guru', 'kelas', 'mapel', 'jtm'];
    if (!validSheets.includes(sheetName)) {
      return jsonResponse({ error: 'Parameter sheet tidak valid. Gunakan: guru, kelas, mapel, jtm, all' }, 400);
    }

    const data = readSheet(sheetName);
    return jsonResponse({ success: true, data: data });
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}

/**
 * POST Handler
 * Body: { action: "create"|"update"|"delete", sheet: "...", data: {...} }
 */
function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.tryLock(10000);
  } catch (err) {
    return jsonResponse({ error: 'Server sibuk, coba lagi.' }, 429);
  }

  try {
    const body = JSON.parse(e.postData.contents);
    const { action, sheet, data } = body;

    const validSheets = ['guru', 'kelas', 'mapel', 'jtm'];
    if (!validSheets.includes((sheet || '').toLowerCase())) {
      return jsonResponse({ error: 'Sheet tidak valid' }, 400);
    }

    let result;
    switch (action) {
      case 'create':
        result = createRow(sheet, data);
        break;
      case 'update':
        result = updateRow(sheet, data);
        break;
      case 'delete':
        result = deleteRow(sheet, data.id);
        break;
      default:
        return jsonResponse({ error: 'Action tidak valid. Gunakan: create, update, delete' }, 400);
    }

    return jsonResponse({ success: true, data: result });
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Helper: Baca semua data dari sheet
 */
function readSheet(sheetName) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(capitalize(sheetName));
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];

  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

/**
 * Helper: Tambah baris baru
 */
function createRow(sheetName, data) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(capitalize(sheetName));

  // Generate ID
  data.id = Utilities.getUuid();

  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const row = headers.map(h => data[h] || '');
  sheet.appendRow(row);

  return data;
}

/**
 * Helper: Update baris berdasarkan ID
 */
function updateRow(sheetName, data) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(capitalize(sheetName));
  const allData = sheet.getDataRange().getValues();
  const headers = allData[0];
  const idCol = headers.indexOf('id');

  for (let i = 1; i < allData.length; i++) {
    if (allData[i][idCol] === data.id) {
      const row = headers.map(h => data[h] !== undefined ? data[h] : allData[i][headers.indexOf(h)]);
      sheet.getRange(i + 1, 1, 1, headers.length).setValues([row]);
      return data;
    }
  }

  throw new Error('Data dengan ID tersebut tidak ditemukan');
}

/**
 * Helper: Hapus baris berdasarkan ID
 */
function deleteRow(sheetName, id) {
  const ss = getSpreadsheet();
  const sheet = ss.getSheetByName(capitalize(sheetName));
  const allData = sheet.getDataRange().getValues();
  const headers = allData[0];
  const idCol = headers.indexOf('id');

  for (let i = 1; i < allData.length; i++) {
    if (allData[i][idCol] === id) {
      sheet.deleteRow(i + 1);
      return { id: id, deleted: true };
    }
  }

  throw new Error('Data dengan ID tersebut tidak ditemukan');
}

/**
 * Helper: JSON response
 */
function jsonResponse(data, status) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Helper: Capitalize first letter
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Setup: Buat sheet-sheet yang diperlukan beserta header
 */
function setupSheets() {
  const ss = getSpreadsheet();

  const sheets = {
    'Guru': ['id', 'nama'],
    'Kelas': ['id', 'nama_kelas', 'wali_kelas_id'],
    'Mapel': ['id', 'kode', 'nama', 'kelompok'],
    'JTM': ['id', 'guru_id', 'mapel_id', 'kelas_id', 'jam_per_minggu']
  };

  for (const [name, headers] of Object.entries(sheets)) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    // Set headers di baris pertama
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    // Format header
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#1e6b4f')
      .setFontColor('#ffffff');
  }

  SpreadsheetApp.getUi().alert('Setup selesai! Sheet Guru, Kelas, Mapel, dan JTM telah dibuat.');
}
