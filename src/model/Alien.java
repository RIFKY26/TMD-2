package model;

import java.awt.*;

/**
 * Kelas untuk representasi Alien
 */
public class Alien {
    private int x;
    private int y;
    private int width;
    private int height;
    private int speed = 1;
    private int imageIndex; // Index gambar untuk konsistensi visual
    private double angle = 270; // Arah alien dalam derajat (default: atas/270)
    
    public Alien(int x, int y, int width, int height, int imageIndex) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.imageIndex = imageIndex;
    }
    
    public void update() {
        y -= speed; // Move up
        // Update angle berdasarkan pergerakan (ke atas = 270 derajat)
        angle = 270;
    }
    
    public void update(int dx, int dy) {
        x += dx;
        y += dy;
        
        // Update angle berdasarkan pergerakan
        if (dx != 0 || dy != 0) {
            if (dx == 0) {
                angle = dy > 0 ? 90 : 270;
            } else if (dy == 0) {
                angle = dx > 0 ? 0 : 180;
            } else {
                if (dx > 0 && dy > 0) {
                    angle = 45;
                } else if (dx > 0 && dy < 0) {
                    angle = 315;
                } else if (dx < 0 && dy > 0) {
                    angle = 135;
                } else if (dx < 0 && dy < 0) {
                    angle = 225;
                }
            }
        }
    }
    
    public Rectangle getBounds() {
        return new Rectangle(x, y, width, height);
    }
    
    public int getX() { return x; }
    public int getY() { return y; }
    public int getWidth() { return width; }
    public int getHeight() { return height; }
    public int getImageIndex() { return imageIndex; }
    public double getAngle() { return angle; }
}

