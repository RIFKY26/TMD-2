package model;

import java.awt.*;

/**
 * Kelas untuk representasi Peluru
 */
public class Bullet {
    private int x;
    private int y;
    private double dx; // Velocity X
    private double dy; // Velocity Y
    private int speed;
    private boolean isPlayerBullet;
    
    /**
     * Constructor untuk peluru dengan arah spesifik
     * @param x posisi X awal
     * @param y posisi Y awal
     * @param angle sudut dalam derajat (0 = kanan, 90 = bawah, 180 = kiri, 270 = atas)
     * @param speed kecepatan peluru
     * @param isPlayerBullet apakah ini peluru player
     */
    public Bullet(int x, int y, double angle, int speed, boolean isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.isPlayerBullet = isPlayerBullet;
        
        // Konversi sudut ke radian dan hitung velocity
        double angleRad = Math.toRadians(angle);
        this.dx = Math.cos(angleRad) * speed;
        this.dy = Math.sin(angleRad) * speed;
    }
    
    /**
     * Constructor lama untuk backward compatibility (menembak ke bawah/atas)
     */
    public Bullet(int x, int y, int speed, boolean isPlayerBullet) {
        this(x, y, isPlayerBullet ? 90 : 270, speed, isPlayerBullet);
    }
    
    public void update() {
        x += (int) dx;
        y += (int) dy;
    }
    
    public Rectangle getBounds() {
        return new Rectangle(x - 3, y - 3, 6, 6);
    }
    
    public int getX() { return x; }
    public int getY() { return y; }
    public boolean isAlienBullet() { return !isPlayerBullet; }
}

