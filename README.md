# Lamar.in - Personal Jobseeker CRM

Prototipe PWA mobile-first berbasis Next.js untuk Personal Jobseeker CRM sesuai PRD v2 Cost Efficient. Fokus sistem bergeser dari papan loker konvensional menjadi tempat menyimpan loker dari platform mana pun, melacak progres lamaran, dan membuat follow-up template tanpa biaya API AI.

## Menjalankan Aplikasi

```bash
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

## Logika PRD v2

- Universal Job Input: pengguna memasukkan posisi, perusahaan, lokasi, tanggal melamar, dan tautan sumber loker.
- Universal Kanban Tracker: status `Wishlist`, `Applied`, `Interview`, `Offering`, dan `Rejected`.
- Free tier: maksimal 15 kartu lamaran aktif.
- Premium tier: membuka slot tracker tanpa batas dan ATS Resume Checker.
- Dynamic Follow-Up Template: lamaran di status `Applied` lebih dari 7 hari memunculkan draf follow-up siap salin.
- Zero-cost operation: data prototipe disimpan di `localStorage`; Supabase/PostgreSQL bisa menjadi upgrade berikutnya.

Endpoint lama `/api/jobs` masih tersedia sebagai eksperimen integrasi API loker, tetapi tidak menjadi alur utama PRD v2 karena tujuan versi ini adalah menekan biaya operasional.

## Validasi

```bash
npm run typecheck
npm run build
```
