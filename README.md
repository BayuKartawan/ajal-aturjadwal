# Ajal — Atur Jadwal Madrasah Ibtida'iyah

Aplikasi penjadwalan mingguan khusus jenjang MI yang menghasilkan jadwal guru tanpa tabrakan, siap cetak.

## Teknologi

- **Frontend**: Nuxt 3 + Tailwind CSS v4
- **Backend**: Google Apps Script + Google Sheets
- **Library**: xlsx (export), lucide-vue-next (icons)

## Struktur

```
├── app/             ← Nuxt 3 Frontend Application
├── server/          ← Nuxt 3 Backend Server (API)
├── public/          ← Static Assets
├── appscript/       ← Google Apps Script (copy ke Apps Script Editor)
├── package.json     ← Nuxt + dev dependencies
├── nuxt.config.ts   ← Nuxt configuration
└── README.md        ← Dokumentasi project
```

## Setup

### 1. Google Apps Script

1. Buat Google Spreadsheet baru
2. Buka **Extensions > Apps Script**
3. Copy semua file `.gs` dari folder `appscript/` ke editor
4. Jalankan fungsi `setupSheets()` untuk membuat sheet dan header
5. Deploy sebagai Web App:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy URL deployment

### 2. Nuxt App

```bash
pnpm install

# Buat file .env
echo "APPSCRIPT_URL=<paste URL deployment>" > .env

# Jalankan dev server
pnpm dev
```

## Fitur

- ✅ CRUD Guru, Kelas, Mapel, JTM
- ✅ Generate jadwal otomatis tanpa tabrakan
- ✅ View jadwal per kelas & per guru
- ✅ Export ke XLSX
- ✅ Print-ready layout (A4)
- ✅ Responsive mobile-first
- ✅ Cache API (Nitro SWR + Browser cache)
