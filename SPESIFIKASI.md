# Checklist Spesifikasi Game Hide and Seek The Challenge

## ✅ Spesifikasi yang Sudah Diimplementasikan

### 1. Arsitektur
- [x] Menggunakan konsep MVP/MVVM/MVI (MVP pattern digunakan)
- [x] Menggunakan Thread/Runnable untuk animasi (GameThread)
- [x] Bahasa pemrograman Java (OOP murni)
- [x] Menggunakan GUI (JFrame, Swing)
- [x] Desktop application (bukan web)

### 2. Database (Model)
- [x] Tabel `tbenefit` dengan kolom:
  - [x] username (TEXT PRIMARY KEY)
  - [x] skor (INTEGER)
  - [x] peluru_meleset (INTEGER)
  - [x] sisa_peluru (INTEGER)
- [x] Skor dan peluru alien selalu disimpan setiap permainan
- [x] Sisa peluru di akhir permainan bisa digunakan di permainan berikutnya

### 3. Business Process (Presenter)
- [x] Proses pergerakan game
- [x] Proses menerima masukan keyboard

### 4. View
- [x] Tampilan di JFrame sebagai GUI utama
- [x] Kelas Main memanggil kelas di modul view

### 5. Spesifikasi Game

#### Tampilan Awal
- [x] Menampilkan semua isi tabel tbenefit saat game dieksekusi
- [x] Tampilan data dengan scroll untuk melihat semua data
- [x] Username dimasukkan jika belum ada di tabel
- [x] Jika username sudah ada, tidak perlu dimasukkan lagi
- [x] Username disimpan jika tombol Play diklik
- [x] Permainan hanya dimulai jika tombol Play diklik

#### Kontrol Game
- [x] Tombol SPACE untuk menghentikan permainan dan kembali ke tampilan awal
- [x] Game Over jika pemeran utama tertembak
- [x] Tombol panah (up, down, right, left) untuk menggerakkan pemeran utama
- [x] Pemeran utama dapat berupa gambar yang bisa digerakkan

#### Gameplay
- [x] Alien di-generate secara otomatis oleh game
- [x] Peluru yang ditembakkan alien otomatis
- [x] Skor bertambah setiap alien yang tertembak
- [x] Jumlah peluru meleset bertambah setiap peluru alien meleset
- [x] Peluru player bertambah setiap kali peluru alien meleset
- [x] Setiap peluru yang ditembakkan player mengurangi jumlah peluru

#### Visual
- [x] Posisi batu/perlindungan di-generate saat permainan dimulai (random)
- [x] Pemeran utama muncul dari tengah
- [x] Alien muncul dari bawah
- [x] Warna background, batu, alien, peluru, dan pemeran utama dapat dibedakan
- [x] Menggunakan gambar dari folder `gambar/`

### 6. Bonus (20 poin)
- [x] Musik legal yang sesuai tema permainan
- [x] Musik berbunyi di menu permainan
- [x] Implementasi MusicPlayer untuk memutar musik

### 7. Janji
- [x] Janji dituliskan sebagai komentar dalam kode program (di Main.java)

## Catatan Implementasi

### Struktur Package
```
src/
├── model/          # Model layer
│   ├── Database.java
│   ├── PlayerData.java
│   ├── GameState.java
│   ├── Alien.java
│   ├── Bullet.java
│   └── Obstacle.java
├── view/           # View layer
│   ├── MainMenuView.java
│   └── GameView.java
├── presenter/      # Presenter layer
│   ├── GamePresenter.java
│   └── GameThread.java
├── util/           # Utility
│   └── MusicPlayer.java
└── Main.java       # Entry point
```

### Dependencies
- SQLite JDBC (lib/sqlite-jdbc-3.44.1.0.jar)
- SLF4J (lib/slf4j-api-2.0.9.jar, lib/slf4j-nop-2.0.9.jar)

### File yang Diperlukan
- Gambar di folder `gambar/`:
  - pesawatplayer.png
  - alien2.png, alien3.png, alien4.png, alien5.png
  - meteor.png
- Musik (opsional) di folder `music/`:
  - game_music.wav (format WAV, legal dan gratis)

### Cara Kompilasi
1. Jalankan `compile.bat` untuk kompilasi
2. Jalankan `run.bat` untuk menjalankan game

Atau manual:
```bash
javac -cp "lib/*" -d bin src/model/*.java src/view/*.java src/presenter/*.java src/util/*.java src/Main.java
java -cp "bin;lib/*" Main
```

## Fitur Tambahan (Kreativitas)

1. **HUD (Heads Up Display)**: Menampilkan skor, peluru, dan peluru meleset secara real-time
2. **Smooth Animation**: Menggunakan Thread dengan FPS control untuk animasi yang smooth
3. **Collision Detection**: Deteksi tabrakan yang akurat menggunakan Rectangle intersection
4. **Random Obstacle Generation**: Obstacle di-generate secara random setiap permainan
5. **Multiple Alien Types**: Menggunakan berbagai gambar alien untuk variasi visual
6. **Pause Feature**: Game dapat di-pause dengan tombol SPACE

