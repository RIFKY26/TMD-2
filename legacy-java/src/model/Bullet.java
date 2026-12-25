package model;

import java.awt.*;

/**
 * Kelas untuk representasi Peluru
 */
public class Bullet {
    private int x;
    private int y;
    private int speed;
    private boolean isPlayerBullet;
    
    public Bullet(int x, int y, int speed, boolean isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.isPlayerBullet = isPlayerBullet;
    }
    
    public void update() {
        if (isPlayerBullet) {
            y += speed; // Player bullet moves down
        } else {
            y -= speed; // Alien bullet moves up
        }
    }
    
    public Rectangle getBounds() {
        return new Rectangle(x - 3, y - 3, 6, 6);
    }
    
    public int getX() { return x; }
    public int getY() { return y; }
    public boolean isAlienBullet() { return !isPlayerBullet; }
}

