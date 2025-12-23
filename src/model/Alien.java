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
    // Sudut logis: 0=kanan, 90=bawah, 180=kiri, 270=atas
    private double angle = 270;
    private int vx = 0;
    private int vy = -speed;
    
    public Alien(int x, int y, int width, int height, int imageIndex) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.imageIndex = imageIndex;
        updateAngleFromVelocity();
    }

    public Alien(int x, int y, int width, int height, int imageIndex, int vx, int vy) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.imageIndex = imageIndex;
        this.vx = vx;
        this.vy = vy;
        updateAngleFromVelocity();
    }
    
    public void update() {
        x += vx;
        y += vy;
        updateAngleFromVelocity();
    }
    
    public void update(int dx, int dy) {
        // Backward compatibility: treat dx/dy as one-step velocity update.
        vx = dx;
        vy = dy;
        update();
    }

    private void updateAngleFromVelocity() {
        if (vx == 0 && vy == 0) return;
        angle = normalizeAngle(Math.toDegrees(Math.atan2(vy, vx)));
    }

    private static double normalizeAngle(double deg) {
        deg %= 360.0;
        if (deg < 0) deg += 360.0;
        return deg;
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

