package model;

import java.awt.*;

/**
 * Kelas untuk representasi Obstacle/Batu
 */
public class Obstacle {
    private int x;
    private int y;
    private int width;
    private int height;
    
    public Obstacle(int x, int y, int width, int height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
    
    public Rectangle getBounds() {
        return new Rectangle(x, y, width, height);
    }
    
    public int getX() { return x; }
    public int getY() { return y; }
    public int getWidth() { return width; }
    public int getHeight() { return height; }
}

