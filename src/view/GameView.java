package view;

import model.*;
import javax.swing.*;
import java.awt.*;
import java.awt.event.KeyListener;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.File;
import java.io.IOException;

/**
 * View untuk game panel
 */
public class GameView extends JPanel {
    private GameState gameState;
    private BufferedImage playerImage;
    private BufferedImage[] alienImages;
    private BufferedImage obstacleImage;
    
    public GameView(GameState gameState) {
        this.gameState = gameState;
        setPreferredSize(new Dimension(gameState.getGameWidth(), gameState.getGameHeight()));
        setBackground(new Color(10, 10, 30));
        setFocusable(true);
        loadImages();
    }
    
    /**
     * Load gambar dari folder gambar
     */
    private void loadImages() {
        try {
            // Load player image
            playerImage = ImageIO.read(new File("gambar/pesawatplayer.png"));
            
            // Load alien images
            alienImages = new BufferedImage[4];
            alienImages[0] = ImageIO.read(new File("gambar/alien2.png"));
            alienImages[1] = ImageIO.read(new File("gambar/alien3.png"));
            alienImages[2] = ImageIO.read(new File("gambar/alien4.png"));
            alienImages[3] = ImageIO.read(new File("gambar/alien5.png"));
            
            // Load obstacle image
            obstacleImage = ImageIO.read(new File("gambar/meteor.png"));
        } catch (IOException e) {
            System.err.println("Error loading images: " + e.getMessage());
            // Use default colors if images fail to load
        }
    }
    
    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        Graphics2D g2d = (Graphics2D) g;
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        
        // Draw obstacles (create copy to avoid ConcurrentModificationException)
        g2d.setColor(new Color(100, 50, 0));
        java.util.List<Obstacle> obstacles = new java.util.ArrayList<>(gameState.getObstacles());
        for (Obstacle obs : obstacles) {
            if (obstacleImage != null) {
                g2d.drawImage(obstacleImage, obs.getX(), obs.getY(), 
                             obs.getWidth(), obs.getHeight(), null);
            } else {
                g2d.fillRect(obs.getX(), obs.getY(), obs.getWidth(), obs.getHeight());
            }
        }
        
        // Draw player dengan rotasi
        if (playerImage != null) {
            int playerX = gameState.getPlayerX();
            int playerY = gameState.getPlayerY();
            int playerWidth = gameState.getPlayerWidth();
            int playerHeight = gameState.getPlayerHeight();
            double playerAngle = gameState.getPlayerAngle();
            // Sprite default menghadap bawah (90° logis). Jadi untuk render perlu offset -90°.
            double renderAngle = playerAngle - 90;
            
            // Simpan transformasi sebelumnya
            java.awt.geom.AffineTransform oldTransform = g2d.getTransform();
            
            // Rotasi di tengah player
            g2d.translate(playerX + playerWidth / 2, playerY + playerHeight / 2);
            g2d.rotate(Math.toRadians(renderAngle));
            g2d.translate(-playerWidth / 2, -playerHeight / 2);
            
            g2d.drawImage(playerImage, 0, 0, playerWidth, playerHeight, null);
            
            // Kembalikan transformasi
            g2d.setTransform(oldTransform);
        } else {
            g2d.setColor(Color.CYAN);
            g2d.fillRect(gameState.getPlayerX(), gameState.getPlayerY(),
                        gameState.getPlayerWidth(), gameState.getPlayerHeight());
        }
        
        // Draw aliens dengan rotasi (create copy to avoid ConcurrentModificationException)
        java.util.List<Alien> aliens = new java.util.ArrayList<>(gameState.getAliens());
        for (Alien alien : aliens) {
            if (alienImages != null && alienImages.length > 0) {
                // Gunakan imageIndex dari alien untuk konsistensi gambar
                int imgIndex = alien.getImageIndex() % alienImages.length;
                BufferedImage img = alienImages[imgIndex];
                
                int alienX = alien.getX();
                int alienY = alien.getY();
                int alienWidth = alien.getWidth();
                int alienHeight = alien.getHeight();
                double alienAngle = alien.getAngle();
                // Sama: sprite alien juga diasumsikan default menghadap bawah (90° logis)
                double renderAlienAngle = alienAngle - 90;
                
                // Simpan transformasi sebelumnya
                java.awt.geom.AffineTransform oldTransform = g2d.getTransform();
                
                // Rotasi di tengah alien
                g2d.translate(alienX + alienWidth / 2, alienY + alienHeight / 2);
                g2d.rotate(Math.toRadians(renderAlienAngle));
                g2d.translate(-alienWidth / 2, -alienHeight / 2);
                
                g2d.drawImage(img, 0, 0, alienWidth, alienHeight, null);
                
                // Kembalikan transformasi
                g2d.setTransform(oldTransform);
            } else {
                g2d.setColor(Color.RED);
                g2d.fillRect(alien.getX(), alien.getY(), alien.getWidth(), alien.getHeight());
            }
        }
        
        // Draw alien bullets (create copy to avoid ConcurrentModificationException)
        g2d.setColor(Color.YELLOW);
        java.util.List<Bullet> alienBullets = new java.util.ArrayList<>(gameState.getAlienBullets());
        for (Bullet bullet : alienBullets) {
            g2d.fillOval(bullet.getX() - 3, bullet.getY() - 3, 6, 6);
        }
        
        // Draw player bullets (create copy to avoid ConcurrentModificationException)
        g2d.setColor(Color.GREEN);
        java.util.List<Bullet> playerBullets = new java.util.ArrayList<>(gameState.getPlayerBullets());
        for (Bullet bullet : playerBullets) {
            g2d.fillOval(bullet.getX() - 3, bullet.getY() - 3, 6, 6);
        }
        
        // Draw HUD
        drawHUD(g2d);
        
        // Draw game over
        if (gameState.isGameOver()) {
            drawGameOver(g2d);
        }
    }
    
    /**
     * Draw HUD (Heads Up Display)
     */
    private void drawHUD(Graphics2D g2d) {
        g2d.setColor(Color.WHITE);
        g2d.setFont(new Font("Arial", Font.BOLD, 16));
        
        int y = 20;
        g2d.drawString("Skor: " + gameState.getSkor(), 10, y);
        y += 25;
        g2d.drawString("Peluru: " + gameState.getPeluruPlayer(), 10, y);
        y += 25;
        g2d.drawString("Peluru Meleset: " + gameState.getPeluruMeleset(), 10, y);
        y += 25;
        g2d.drawString("Fase: " + gameState.getCurrentWave(), 10, y);
    }
    
    /**
     * Draw game over screen
     */
    private void drawGameOver(Graphics2D g2d) {
        g2d.setColor(new Color(0, 0, 0, 200));
        g2d.fillRect(0, 0, getWidth(), getHeight());
        
        g2d.setColor(Color.RED);
        g2d.setFont(new Font("Arial", Font.BOLD, 48));
        String text = "GAME OVER";
        FontMetrics fm = g2d.getFontMetrics();
        int x = (getWidth() - fm.stringWidth(text)) / 2;
        int y = getHeight() / 2;
        g2d.drawString(text, x, y);
        
        g2d.setColor(Color.WHITE);
        g2d.setFont(new Font("Arial", Font.PLAIN, 24));
        text = "Tekan SPACE untuk kembali ke menu";
        fm = g2d.getFontMetrics();
        x = (getWidth() - fm.stringWidth(text)) / 2;
        y += 50;
        g2d.drawString(text, x, y);
    }
    
    public void setKeyListener(KeyListener listener) {
        addKeyListener(listener);
    }
    
    public void updateGameState(GameState newState) {
        this.gameState = newState;
    }
}

