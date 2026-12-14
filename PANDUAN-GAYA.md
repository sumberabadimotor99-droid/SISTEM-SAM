# Panduan gaya "Ruang Kelola" (Sumber Abadi)

Dipakai supaya situs lain (Pesanan/Grosir, Member) tampil serasi dengan hub.
Sumber aslinya: `style.css` di repo SISTEM-SAM. Tidak ada rahasia di sini.
Hanya ubah tampilan (CSS). Jangan ubah logika, data, link, nama menu, atau isi pesan.

## Rasa
Terang, lega, rapi. Latar abu hangat, kartu putih bersudut membulat, merah Sumber Abadi
hanya untuk tombol utama, menu aktif, dan hal yang perlu perhatian. Huruf besar dan jelas,
teks kecil tetap gelap supaya mudah dibaca (hindari abu pucat).

## Token (salin apa adanya)
```css
:root{
  --red:#d71920; --red-d:#b8141a; --tint:#fbeeee; --tint-b:#f0cccc;
  --ink:#1f2430; --bg:#f7f6f4; --paper:#fff; --line:#dfe3e6; --mut:#4e5663; --dot:#c3c9cf;
  --f-body:"Plus Jakarta Sans","Segoe UI",system-ui,-apple-system,Roboto,sans-serif;
  --r:10px;   /* tombol, input */
  --rc:14px;  /* kartu */
}
body{font-family:var(--f-body);background:var(--bg);color:var(--ink);font-size:16px;line-height:1.5}
```
Font dari Google Fonts: `Plus Jakarta Sans` (400, 500, 600, 700, 800).
Satu font untuk semuanya. Tidak ada huruf mesin ketik atau huruf berkait.
Angka besar: tebal 800, ukuran 28 sampai 34px.

## Komponen
- **Latar halaman:** `--bg`. **Kartu/panel:** `--paper`, border 1px `--line`, radius `--rc`,
  padding 16 sampai 22px. Tanpa garis ganda. Bayangan boleh tipis (`0 6px 18px #1f24301a`) hanya saat hover.
- **Judul halaman:** kecil di atasnya (eyebrow) 12 sampai 13px, huruf kapital, tebal,
  `letter-spacing:.12em`, warna `--red-d`; di bawahnya judul 34px tebal 800.
- **Judul bagian kecil:** 12px, kapital, tebal, `letter-spacing:.12em`.
- **Kotak "Perlu perhatian":** latar `#fffaf0`, border `#f0dfb8`, radius `--rc`; isi tiga kartu putih kecil.
- **Kotak ajakan:** latar `--tint`, border `--tint-b`, radius `--rc`, satu tombol utama di kanan.
- **Tombol utama:** latar `--red-d`, teks putih, tebal, tinggi minimal 44px, radius `--r`. Hover lebih gelap.
- **Tombol biasa:** latar `--paper`, border 1px `--line`, radius `--r`. Hover: border `--red`, teks `--red-d`.
- **Tab/menu pil:** latar putih, border `--line`, radius `--r`, tinggi 44px. Aktif: latar `--red-d`, teks putih.
- **Baris daftar:** garis bawah 1px `--line` (bukan titik-titik).
- **Lencana jumlah:** latar `--red`, teks putih, bulat penuh, 12px tebal.
- **Item aktif di menu samping:** latar `--tint`, garis kiri 4px `--red`, teks tebal, radius `--r`.
- **Input:** tinggi minimal 44px, border 1px `--line`, radius `--r`, fokus `outline:3px solid var(--ink)`.
- **WhatsApp:** tombol kirim WA boleh hijau tua `#15803d` (teks putih lolos kontras).

## Aturan
- Kontras teks minimal 4,5 banding 1. Jangan pakai abu lebih pucat dari `--mut` untuk teks.
- Fokus keyboard harus terlihat. Jangan `outline:none` tanpa pengganti.
- Animasi cepat (sekitar 120ms). Hormati `prefers-reduced-motion`.
- Ikon garis (stroke 2px), bukan emoji.
- Target sentuh minimal 44px. Di HP, menu utama di bawah.

## Yang JANGAN diubah
- Logika, data, link, nama menu, dan isi pesan.
- PROMO-MEMBER: jangan diubah tanpa persetujuan pemilik. Barcode pendaftarannya dipakai publik.
  Tampilan barunya diuji di salinan terpisah (`/member-baru/` di repo hub), bukan di situs yang hidup.
- Logo dan nama merek lain tidak boleh dipakai. Gaya ini hanya terinspirasi tata letak, bukan merek.
