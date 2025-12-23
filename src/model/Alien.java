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
    private int speed = 2;
    private int imageIndex; // Index gambar untuk konsistensi visual
    
    public Alien(int x, int y, int width, int height, int imageIndex) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.imageIndex = imageIndex;
    }
    
    public void update() {
        x -= speed; // Move left (alien datang dari kanan)
    }
    
    public Rectangle getBounds() {
        return new Rectangle(x, y, width, height);
    }
    
    public int getX() { return x; }
    public int getY() { return y; }
    public int getWidth() { return width; }
    public int getHeight() { return height; }
    public int getImageIndex() { return imageIndex; }
}

