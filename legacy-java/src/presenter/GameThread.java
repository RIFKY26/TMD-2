package presenter;

import model.GameState;
import view.GameView;

/**
 * Thread untuk animasi game
 */
public class GameThread extends Thread {
    private GameState gameState;
    private GameView gameView;
    private GamePresenter presenter;
    private boolean running = true;
    private static final int FPS = 60;
    private static final long FRAME_TIME = 1000 / FPS;
    
    public GameThread(GameState gameState, GameView gameView, GamePresenter presenter) {
        this.gameState = gameState;
        this.gameView = gameView;
        this.presenter = presenter;
    }
    
    @Override
    public void run() {
        long lastTime = System.currentTimeMillis();
        
        while (running) {
            long currentTime = System.currentTimeMillis();
            long deltaTime = currentTime - lastTime;
            
            if (deltaTime >= FRAME_TIME) {
                // Update player movement
                presenter.updatePlayerMovement();
                
                // Update game state
                gameState.update();
                
                // Repaint view
                gameView.repaint();
                
                // Check if game over
                if (gameState.isGameOver()) {
                    // Game over screen will be shown in view
                }
                
                lastTime = currentTime;
            }
            
            try {
                Thread.sleep(1);
            } catch (InterruptedException e) {
                break;
            }
        }
    }
    
    public void stopGame() {
        running = false;
    }
}

