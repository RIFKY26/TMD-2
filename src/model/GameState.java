package model;

import java.awt.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Kelas untuk menyimpan state permainan
 */
public class GameState {
    // Player
    private int playerX;
    private int playerY;
    private int playerWidth = 50;
    private int playerHeight = 50;
    private int peluruPlayer = 0;
    private Direction playerAimDirection = Direction.RIGHT;
    
    // Alien
    private List<Alien> aliens;
    private List<Bullet> alienBullets;
    private List<Bullet> playerBullets;
    
    // Obstacle/Batu
    private List<Obstacle> obstacles;
    
    // Game stats
    private int skor = 0;
    private int peluruMeleset = 0;
    private boolean gameOver = false;
    private boolean gamePaused = false;
    private int frameCount = 0; // Untuk delay spawn awal
    
    // Wave/Fase system
    private int currentWave = 0; // Fase saat ini
    private int aliensInWave = 0; // Jumlah alien yang sudah di-spawn di fase ini
    private int maxAliensPerWave = 3; // Maksimal alien per fase
    private boolean waveActive = false; // Apakah fase sedang aktif
    private int waveStartFrame = 0; // Frame saat fase dimulai
    
    // Game dimensions
    private int gameWidth = 800;
    private int gameHeight = 600;
    
    private Random random = new Random();
    
    public GameState(int initialPeluru) {
        this.peluruPlayer = initialPeluru;
        // Konsep baru: player mulai di kiri-tengah, alien datang dari kanan.
        this.playerX = 60;
        this.playerY = gameHeight / 2 - playerHeight / 2;
        
        aliens = new ArrayList<>();
        alienBullets = new ArrayList<>();
        playerBullets = new ArrayList<>();
        obstacles = new ArrayList<>();
        
        generateObstacles();
        
        // Tidak spawn alien langsung, biarkan spawn secara natural
    }
    
    /**
     * Generate obstacles secara random
     */
    private void generateObstacles() {
        obstacles.clear();
        int obstacleCount = 5 + random.nextInt(5); // 5-9 obstacles
        
        for (int i = 0; i < obstacleCount; i++) {
            int x = random.nextInt(gameWidth - 50);
            int y = random.nextInt(gameHeight - 50);
            obstacles.add(new Obstacle(x, y, 40, 40));
        }
    }
    
    /**
     * Generate alien baru dari bawah
     */
    public void spawnAlien() {
        // Konsep baru: alien spawn dari kanan layar
        int x = gameWidth + 40; // sedikit di luar layar agar terlihat muncul
        int y = random.nextInt(gameHeight - 40);
        // Gunakan random imageIndex untuk variasi, tapi konsisten untuk setiap alien
        int imageIndex = random.nextInt(4); // 0-3 untuk 4 gambar alien
        aliens.add(new Alien(x, y, 40, 40, imageIndex));
    }
    
    /**
     * Memulai fase baru
     */
    private void startNewWave() {
        currentWave++;
        aliensInWave = 0;
        waveActive = true;
        waveStartFrame = frameCount;
        // Meningkatkan kesulitan setiap fase (lebih banyak alien)
        maxAliensPerWave = 3 + (currentWave / 2); // Fase 1: 3, Fase 2: 3, Fase 3: 4, dst
        if (maxAliensPerWave > 6) maxAliensPerWave = 6; // Maksimal 6 alien per fase
    }
    
    /**
     * Mengakhiri fase saat ini
     */
    private void endWave() {
        waveActive = false;
        aliensInWave = 0;
        // Delay sebelum fase berikutnya (120 frame = ~2 detik)
        waveStartFrame = frameCount + 120;
    }
    
    /**
     * Update posisi player
     */
    public void movePlayer(int dx, int dy) {
        // Update arah aim dari input (tetap berubah walau gerak ketahan obstacle)
        updatePlayerAimFromInput(dx, dy);

        int newX = playerX + dx;
        int newY = playerY + dy;
        
        // Boundary check
        if (newX >= 0 && newX <= gameWidth - playerWidth) {
            playerX = newX;
        }
        if (newY >= 0 && newY <= gameHeight - playerHeight) {
            playerY = newY;
        }
        
        // Check collision with obstacles
        Rectangle playerRect = new Rectangle(playerX, playerY, playerWidth, playerHeight);
        for (Obstacle obs : obstacles) {
            if (playerRect.intersects(obs.getBounds())) {
                // Revert movement
                playerX -= dx;
                playerY -= dy;
                break;
            }
        }
    }
    
    /**
     * Player menembak
     */
    public void playerShoot() {
        if (peluruPlayer > 0) {
            // Konsep baru: player menembak sesuai arah aim saat ini (kanan / diagonal / dst)
            double startX = playerX + playerWidth / 2.0;
            double startY = playerY + playerHeight / 2.0;
            playerBullets.add(createBullet(startX, startY, playerAimDirection, 7.0, true));
            peluruPlayer--;
        }
    }
    
    /**
     * Alien menembak
     */
    public void alienShoot() {
        for (Alien alien : aliens) {
            if (random.nextInt(100) < 2) { // 2% chance per frame
                Direction dir = computeAlienShootDirection(alien);
                double startX = alien.getX() + alien.getWidth() / 2.0;
                double startY = alien.getY() + alien.getHeight() / 2.0;
                alienBullets.add(createBullet(startX, startY, dir, 5.0, false));
            }
        }
    }
    
    /**
     * Update aim player berdasarkan input dx/dy.
     *
     * Behavior sesuai request:
     * - Atas  -> tembak kanan-atas
     * - Bawah -> tembak kanan-bawah
     * - Kanan -> tembak kanan
     * - Kiri  -> tembak kiri
     */
    public void updatePlayerAimFromInput(int dx, int dy) {
        int sx = Integer.compare(dx, 0);
        int sy = Integer.compare(dy, 0);

        if (sx == 0 && sy == 0) return;

        // Jika hanya vertikal, default-kan tembakan diagonal ke kanan (sesuai konsep)
        if (sx == 0 && sy == -1) {
            playerAimDirection = Direction.UP_RIGHT;
            return;
        }
        if (sx == 0 && sy == 1) {
            playerAimDirection = Direction.DOWN_RIGHT;
            return;
        }

        playerAimDirection = Direction.fromDelta(dx, dy, playerAimDirection);
    }

    private Bullet createBullet(double startX, double startY, Direction dir, double speed, boolean isPlayerBullet) {
        int ux = dir.dxUnit();
        int uy = dir.dyUnit();
        double len = Math.sqrt((double) ux * ux + (double) uy * uy);
        if (len == 0) len = 1.0;
        double vx = (ux / len) * speed;
        double vy = (uy / len) * speed;
        return new Bullet(startX, startY, vx, vy, isPlayerBullet);
    }

    private Direction computeAlienShootDirection(Alien alien) {
        // Alien tembak ke arah player (kiri / kiri-atas / kiri-bawah).
        int playerCx = playerX + playerWidth / 2;
        int playerCy = playerY + playerHeight / 2;
        int alienCx = alien.getX() + alien.getWidth() / 2;
        int alienCy = alien.getY() + alien.getHeight() / 2;

        int dx = playerCx - alienCx;
        int dy = playerCy - alienCy;

        int sx = Integer.compare(dx, 0);
        int sy = Integer.compare(dy, 0);

        // Threshold kecil supaya tidak jitter antara lurus dan diagonal
        int threshold = 12;
        if (Math.abs(dy) < threshold) sy = 0;

        // Jika sx == 0 (sejajar), tetap pilih kiri agar konsisten arah alien
        if (sx == 0) sx = -1;

        if (sx < 0 && sy == 0) return Direction.LEFT;
        if (sx < 0 && sy < 0) return Direction.UP_LEFT;
        if (sx < 0 && sy > 0) return Direction.DOWN_LEFT;

        if (sx > 0 && sy == 0) return Direction.RIGHT;
        if (sx > 0 && sy < 0) return Direction.UP_RIGHT;
        if (sx > 0 && sy > 0) return Direction.DOWN_RIGHT;

        return Direction.LEFT;
    }

    /**
     * Update semua objek dalam game
     */
    public void update() {
        if (gameOver || gamePaused) return;
        
        frameCount++;
        
        // Update alien bullets
        for (int i = alienBullets.size() - 1; i >= 0; i--) {
            Bullet bullet = alienBullets.get(i);
            bullet.update();
            
            // Check if bullet hits player
            if (bullet.isAlienBullet() && 
                new Rectangle(playerX, playerY, playerWidth, playerHeight)
                    .intersects(bullet.getBounds())) {
                gameOver = true;
                alienBullets.remove(i);
                continue;
            }
            
            // Check if bullet hits obstacle
            boolean hitObstacle = false;
            for (Obstacle obs : obstacles) {
                if (bullet.getBounds().intersects(obs.getBounds())) {
                    hitObstacle = true;
                    break;
                }
            }
            
            // Remove bullet if out of bounds or hit obstacle
            if (isBulletOutOfBounds(bullet) || hitObstacle) {
                if (bullet.isAlienBullet()) {
                    peluruMeleset++;
                    // Peluru player bertambah setiap kali peluru alien meleset
                    peluruPlayer++;
                }
                alienBullets.remove(i);
            }
        }
        
        // Update player bullets
        for (int i = playerBullets.size() - 1; i >= 0; i--) {
            Bullet bullet = playerBullets.get(i);
            bullet.update();
            
            // Check if bullet hits alien
            boolean hitAlien = false;
            for (int j = aliens.size() - 1; j >= 0; j--) {
                Alien alien = aliens.get(j);
                if (bullet.getBounds().intersects(alien.getBounds())) {
                    aliens.remove(j);
                    skor += 10;
                    hitAlien = true;
                    break;
                }
            }
            
            // Check if bullet hits obstacle
            boolean hitObstacle = false;
            for (Obstacle obs : obstacles) {
                if (bullet.getBounds().intersects(obs.getBounds())) {
                    hitObstacle = true;
                    break;
                }
            }

            // Remove bullet if out of bounds or hit alien/obstacle
            if (isBulletOutOfBounds(bullet) || hitAlien || hitObstacle) {
                playerBullets.remove(i);
            }
        }
        
        // Move aliens
        for (Alien alien : aliens) {
            alien.update();
        }
        
        // Remove aliens that are out of bounds
        aliens.removeIf(alien -> alien.getX() < -50);
        
        // Sistem Wave/Fase untuk spawn alien
        // Tunggu 30 frame sebelum memulai fase pertama
        if (frameCount > 30) {
            // Jika tidak ada fase aktif dan tidak ada alien, mulai fase baru
            if (!waveActive && aliens.size() == 0 && frameCount >= waveStartFrame) {
                startNewWave();
            }
            
            // Jika fase aktif, spawn alien secara bertahap
            if (waveActive) {
                // Spawn alien jika belum mencapai maksimal per fase
                if (aliensInWave < maxAliensPerWave) {
                    // Spawn dengan delay antar alien (setiap 60 frame = ~1 detik)
                    int framesSinceWaveStart = frameCount - waveStartFrame;
                    int alienSpawnInterval = 60; // 1 detik per alien
                    
                    // Spawn alien pertama langsung, kemudian setiap interval
                    if (aliensInWave == 0) {
                        // Spawn alien pertama langsung
                        spawnAlien();
                        aliensInWave++;
                    } else if (framesSinceWaveStart > 0 && framesSinceWaveStart % alienSpawnInterval == 0) {
                        // Spawn alien berikutnya setiap interval
                        spawnAlien();
                        aliensInWave++;
                    }
                }
                
                // Jika semua alien di fase ini sudah mati dan sudah di-spawn semua, selesai fase
                if (aliensInWave >= maxAliensPerWave && aliens.size() == 0) {
                    endWave();
                }
            }
        }
        
        // Alien shoot
        alienShoot();
    }

    private boolean isBulletOutOfBounds(Bullet bullet) {
        int margin = 20;
        int x = bullet.getX();
        int y = bullet.getY();
        return x < -margin || x > gameWidth + margin || y < -margin || y > gameHeight + margin;
    }
    
    // Getters and Setters
    public int getPlayerX() { return playerX; }
    public int getPlayerY() { return playerY; }
    public int getPlayerWidth() { return playerWidth; }
    public int getPlayerHeight() { return playerHeight; }
    public int getPeluruPlayer() { return peluruPlayer; }
    public int getSkor() { return skor; }
    public int getPeluruMeleset() { return peluruMeleset; }
    public boolean isGameOver() { return gameOver; }
    public boolean isGamePaused() { return gamePaused; }
    public void setGamePaused(boolean paused) { this.gamePaused = paused; }
    public Direction getPlayerAimDirection() { return playerAimDirection; }
    
    public List<Alien> getAliens() { return aliens; }
    public List<Bullet> getAlienBullets() { return alienBullets; }
    public List<Bullet> getPlayerBullets() { return playerBullets; }
    public List<Obstacle> getObstacles() { return obstacles; }
    
    public int getGameWidth() { return gameWidth; }
    public int getGameHeight() { return gameHeight; }
    public int getCurrentWave() { return currentWave; }
}

