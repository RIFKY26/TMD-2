package model;

import java.awt.*;

/**
 * Kelas untuk representasi Peluru
 */
public class Bullet {
    private double x;
    private double y;
    private final double dx;
    private final double dy;
    private final boolean isPlayerBullet;
    
    /**
     * @param x posisi awal x (pixel)
     * @param y posisi awal y (pixel)
     * @param dx delta x per frame (pixel)
     * @param dy delta y per frame (pixel)
     * @param isPlayerBullet true jika peluru milik player
     */
    public Bullet(double x, double y, double dx, double dy, boolean isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.isPlayerBullet = isPlayerBullet;
    }
    
    public void update() {
        x += dx;
        y += dy;
    }
    
    public Rectangle getBounds() {
        return new Rectangle((int) Math.round(x) - 3, (int) Math.round(y) - 3, 6, 6);
    }
    
    public int getX() { return (int) Math.round(x); }
    public int getY() { return (int) Math.round(y); }
    public boolean isAlienBullet() { return !isPlayerBullet; }
}

