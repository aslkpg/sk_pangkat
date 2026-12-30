# Instalasi SIPANGKAT

## Backend
1. Di spreadsheet lama: File > Buat salinan. Pakai SALINAN.
2. Buat proyek baru di script.google.com, tempel backend/Code.gs.
3. Project Settings > Script Properties: SPREADSHEET_ID = ID salinan.
4. Jalankan fungsi `setup` sekali, izinkan akses.
5. Deploy > Web app. Execute as: Me. Access: Anyone. Salin URL /exec.

## Frontend (GitHub Pages)
1. Isi URL /exec di config.js.
2. Buat repository publik, unggah semua file KECUALI folder backend.
3. Settings > Pages > Deploy from a branch > main / root.

## Sambungan SiPAT V2
1. Tempel fungsi di backend/SiPAT_tambahan.gs ke SiPAT, ubah opsi_ sesuai komentarnya.
2. Script Properties SiPAT: SSO_SECRET (sama persis), SK_URL = alamat GitHub Pages.

## Uji dulu
Login, buat SK, upload SIASN dua kali (kedua harus 0 masuk), cari NIP, export, hapus.
