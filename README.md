# Hide and Seek The Challenge

Game Hide and Seek The Challenge adalah game yang dibuat untuk memenuhi Tugas Masa Depan Individu mata kuliah Desain dan Pemrograman Berorientasi Objek (IK-212).

## Spesifikasi

Game ini menggunakan konsep **MVP (Model-View-Presenter)** pattern dan menggunakan **Thread/Runnable** untuk animasi.

### Fitur Utama

1. **Database**: Menggunakan SQLite untuk menyimpan data player (username, skor, peluru meleset, sisa peluru)
2. **Gameplay**: 
   - Player dapat bergerak dengan arrow keys (atas, bawah, kiri, kanan)
   - Player dapat menembak dengan tombol Z
   - Tombol SPACE untuk pause/resume atau kembali ke menu saat game over
   - Alien muncul dari bawah dan menembak otomatis
   - Peluru player bertambah setiap kali peluru alien meleset
   - Skor bertambah setiap kali alien tertembak
3. **Obstacle**: Batu/perlindungan yang di-generate secara random setiap permainan
4. **Bonus**: Musik background (jika file musik tersedia)

## Struktur Project

```
src/
├── model/          # Model layer (Database, GameState, dll)
├── view/           # View layer (MainMenuView, GameView)
├── presenter/      # Presenter layer (GamePresenter, GameThread)
├── util/           # Utility classes (MusicPlayer)
└── Main.java       # Entry point
```

## Cara Kompilasi dan Menjalankan

### Prasyarat
- Java JDK 8 atau lebih tinggi
- SQLite JDBC driver (sudah ada di folder `lib/`)

### Kompilasi Manual

1. Kompilasi semua file Java:
```bash
javac -cp "lib/*" -d bin src/model/*.java src/view/*.java src/presenter/*.java src/util/*.java src/Main.java
```

2. Jalankan program:
```bash
java -cp "bin;lib/*" Main
```

Atau di Linux/Mac:
```bash
java -cp "bin:lib/*" Main
```

### Menggunakan IDE

1. Import project ke IDE (Eclipse, IntelliJ, NetBeans)
2. Tambahkan semua file JAR di folder `lib/` ke classpath
3. Run `Main.java`

## File yang Diperlukan

- **Gambar**: Semua file gambar harus ada di folder `gambar/`
  - `pesawatplayer.png` - Gambar player
  - `alien2.png`, `alien3.png`, `alien4.png`, `alien5.png` - Gambar alien
  - `meteor.png` - Gambar obstacle/batu

- **Musik (Opsional - Bonus)**: File musik dapat diletakkan di folder `music/`
  - Format: WAV
  - Harus legal dan gratis (contoh dari OpenGameArt.org atau freesound.org)

## Kontrol Game

- **Arrow Keys**: Gerakkan player (atas, bawah, kiri, kanan)
- **Z**: Tembak
- **SPACE**: Pause/Resume atau kembali ke menu saat game over

## Database

Database SQLite akan dibuat otomatis dengan nama `game.db` di folder project. Tabel `tbenefit` berisi:
- `username` (TEXT PRIMARY KEY)
- `skor` (INTEGER)
- `peluru_meleset` (INTEGER)
- `sisa_peluru` (INTEGER)

## Kredit Aset

Jika menggunakan aset gambar/musik dari sumber eksternal, pastikan:
1. Lisensi gratis dan legal
2. Mencantumkan kredit di kode atau dokumentasi

## Catatan

- Game dibuat menggunakan Java Swing untuk GUI
- Animasi menggunakan Thread untuk smooth gameplay
- Database menggunakan SQLite JDBC
- Pattern MVP digunakan untuk pemisahan concern

## Janji

Saya [nama] mengerjakan evaluasi Tugas Masa Depan dalam mata kuliah Desain dan Pemrograman Berorientasi Objek untuk keberkahanNya maka saya tidak melakukan kecurangan seperti yang telah dispesifikasikan. Aamiin.

