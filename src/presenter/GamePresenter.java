package presenter;

import model.*;
import view.GameView;
import view.MainMenuView;
import util.MusicPlayer;
import javax.swing.*;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.awt.event.KeyEvent;
import java.awt.event.KeyListener;

/**
 * Presenter untuk mengelola business logic game
 */
public class GamePresenter {
    private MainMenuView mainMenuView;
    private GameView gameView;
    private GameState gameState;
    private GameThread gameThread;
    private JFrame gameFrame;
    private String currentUsername;
    private Database database;
    private MusicPlayer musicPlayer;
    
    // Key states
    private boolean upPressed = false;
    private boolean downPressed = false;
    private boolean leftPressed = false;
    private boolean rightPressed = false;
    
    public GamePresenter(MainMenuView mainMenuView) {
        this.mainMenuView = mainMenuView;
        this.database = mainMenuView.getDatabase();
        setupMainMenuListeners();
    }
    
    /**
     * Setup listeners untuk main menu
     */
    private void setupMainMenuListeners() {
        mainMenuView.setPlayButtonListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                String username = mainMenuView.getUsername();
                if (username.isEmpty()) {
                    mainMenuView.showMessage("Masukkan username terlebih dahulu!");
                    return;
                }
                startGame(username);
            }
        });
        
        mainMenuView.setQuitButtonListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                System.exit(0);
            }
        });
    }
    
    /**
     * Memulai permainan
     */
    private void startGame(String username) {
        currentUsername = username;
        
        // Check if player exists in database
        PlayerData player = database.getPlayer(username);
        int initialPeluru = 0;
        
        if (player == null) {
            // Insert new player
            database.insertPlayer(username);
        } else {
            // Use sisa peluru from previous game
            initialPeluru = player.getSisaPeluru();
        }
        
        // Create game state
        gameState = new GameState(initialPeluru);
        
        // Create game view
        gameView = new GameView(gameState);
        
        // Create game frame
        gameFrame = new JFrame("Hide and Seek The Challenge - " + username);
        gameFrame.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
        gameFrame.add(gameView);
        gameFrame.pack();
        gameFrame.setLocationRelativeTo(null);
        gameFrame.setResizable(false);
        gameFrame.setVisible(true);
        
        // Setup keyboard listener
        setupKeyboardListener();
        
        // Request focus untuk keyboard input
        gameView.requestFocusInWindow();
        
        // Start game thread
        gameThread = new GameThread(gameState, gameView, this);
        gameThread.start();
        
        // Start background music (bonus)
        musicPlayer = new MusicPlayer();
        // Catatan: File musik harus legal dan gratis
        // Contoh: "music/game_music.wav" dari OpenGameArt.org atau freesound.org
        musicPlayer.playMusic("music/game_music.wav");
        
        // Hide main menu
        mainMenuView.setVisible(false);
    }
    
    /**
     * Setup keyboard listener untuk game
     */
    private void setupKeyboardListener() {
        gameView.setKeyListener(new KeyListener() {
            @Override
            public void keyPressed(KeyEvent e) {
                int keyCode = e.getKeyCode();
                
                switch (keyCode) {
                    case KeyEvent.VK_UP:
                        upPressed = true;
                        break;
                    case KeyEvent.VK_DOWN:
                        downPressed = true;
                        break;
                    case KeyEvent.VK_LEFT:
                        leftPressed = true;
                        break;
                    case KeyEvent.VK_RIGHT:
                        rightPressed = true;
                        break;
                    case KeyEvent.VK_SPACE:
                        if (gameState.isGameOver()) {
                            endGame();
                        } else {
                            gameState.setGamePaused(!gameState.isGamePaused());
                        }
                        break;
                    case KeyEvent.VK_Z:
                        // Player shoot
                        gameState.playerShoot();
                        break;
                }
            }
            
            @Override
            public void keyReleased(KeyEvent e) {
                int keyCode = e.getKeyCode();
                
                switch (keyCode) {
                    case KeyEvent.VK_UP:
                        upPressed = false;
                        break;
                    case KeyEvent.VK_DOWN:
                        downPressed = false;
                        break;
                    case KeyEvent.VK_LEFT:
                        leftPressed = false;
                        break;
                    case KeyEvent.VK_RIGHT:
                        rightPressed = false;
                        break;
                }
            }
            
            @Override
            public void keyTyped(KeyEvent e) {
                // Not used
            }
        });
    }
    
    /**
     * Update player movement berdasarkan key states
     */
    public void updatePlayerMovement() {
        int dx = 0;
        int dy = 0;
        
        if (leftPressed) dx -= 5;
        if (rightPressed) dx += 5;
        if (upPressed) dy -= 5;
        if (downPressed) dy += 5;
        
        if (dx != 0 || dy != 0) {
            gameState.movePlayer(dx, dy);
        }
    }
    
    /**
     * Mengakhiri permainan dan kembali ke menu
     */
    public void endGame() {
        if (gameThread != null) {
            gameThread.stopGame();
        }
        
        // Stop music
        if (musicPlayer != null) {
            musicPlayer.stopMusic();
        }
        
        // Update database
        if (currentUsername != null) {
            database.updatePlayer(
                currentUsername,
                gameState.getSkor(),
                gameState.getPeluruMeleset(),
                gameState.getPeluruPlayer()
            );
        }
        
        // Close game frame
        if (gameFrame != null) {
            gameFrame.dispose();
        }
        
        // Reload data in main menu
        mainMenuView.loadData();
        mainMenuView.setVisible(true);
    }
}

