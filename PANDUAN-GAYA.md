# Panduan gaya "Nota Bengkel" (Sumber Abadi)

Dipakai supaya situs lain (Pesanan/Grosir, Member) tampil serasi dengan hub.
Sumber aslinya: `style.css` di repo ini. Tidak ada rahasia di sini.

## Rasa
Seperti nota bengkel: kertas putih, tinta biru tua, garis ganda, baris bertitik, stempel merah.
Tegas, mudah dibaca sekilas, tidak ramai. Sudut kotak (radius 0 sampai 2px), bukan bulat.
Merah hanya untuk hal yang perlu perhatian atau tombol aksi utama.

## Token (salin apa adanya)
```css
:root{
  --red:#d71920; --red-d:#b8141a; --tint:#fbeaea;
  --ink:#1b2440; --bg:#f4f4f2; --paper:#fff; --line:#c9ccd4; --mut:#5d6577; --dot:#9aa0ae;
  --f-body:"Libre Franklin","Segoe UI",system-ui,-apple-system,Roboto,sans-serif;
  --f-mono:"Courier Prime","Courier New",ui-monospace,monospace;
}
```
Font dari Google Fonts: `Libre Franklin` (400, 500, 700) dan `Courier Prime` (400, 700).
Huruf mesin ketik (`--f-mono`) hanya untuk angka, kode, dan label kecil.

## Komponen
- **Latar halaman:** `--bg`. Kartu dan panel: `--paper`, border 1px `--line`.
- **Kartu penting:** tambah `border-top: 4px double var(--ink)`.
- **Judul bagian kecil:** 12px, huruf kapital, `letter-spacing:.14em`, tebal.
- **Tombol utama:** latar `--red`, teks putih, tebal, tinggi minimal 44px, radius 2px. Hover `--red-d`.
- **Tombol biasa:** latar `--paper`, border `--line`. Hover: border `--red`, teks `--red-d`.
- **Baris data:** label di kiri, garis titik `2px dotted var(--dot)` memanjang, angka (mono) di kanan.
- **Lencana jumlah:** latar `--red`, teks putih, bulat penuh, 12px tebal.
- **Item aktif di menu:** latar `--tint`, garis kiri 4px `--red`, teks tebal.
- **Input:** tinggi minimal 44px, border `--line`, fokus: `outline:3px solid var(--ink)`.

## Aturan
- Kontras teks minimal 4,5 banding 1 (teks abu `--mut` di atas `--paper` sudah lolos).
- Fokus keyboard harus terlihat. Jangan `outline:none` tanpa pengganti.
- Animasi cepat (sekitar 120ms), tanpa efek berlebihan. Hormati `prefers-reduced-motion`.
- Ikon garis (stroke 2px), bukan emoji.
- Target sentuh minimal 44px. Di HP, menu utama di bawah.

## Yang JANGAN diubah
- Logika, data, link, nama menu, dan isi pesan.
- PROMO-MEMBER: jangan diubah tanpa persetujuan pemilik. Barcode pendaftarannya dipakai publik.
  Kalau tampilan mau diseragamkan, uji dulu di salinan terpisah, jangan di situs yang hidup.
