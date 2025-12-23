package util;

import javax.sound.sampled.*;
import java.io.File;
import java.io.IOException;

/**
 * Kelas untuk memutar musik background
 * Bonus: Musik legal yang sesuai tema permainan
 */
public class MusicPlayer {
    private Clip clip;
    private boolean isPlaying = false;
    
    /**
     * Memutar musik dari file
     * Catatan: File musik harus legal dan gratis (contoh: dari freesound.org, 
     * OpenGameArt.org, atau dibuat sendiri)
     */
    public void playMusic(String filePath) {
        // Jangan memutar lagi jika sudah playing
        if (isPlaying) {
            return;
        }
        
        try {
            File musicFile = new File(filePath);
            if (!musicFile.exists()) {
                // Hanya print sekali jika file tidak ditemukan
                if (!isPlaying) {
                    System.out.println("File musik tidak ditemukan: " + filePath);
                    System.out.println("Game akan berjalan tanpa musik.");
                }
                return;
            }
            
            AudioInputStream audioInputStream = AudioSystem.getAudioInputStream(musicFile);
            clip = AudioSystem.getClip();
            clip.open(audioInputStream);
            clip.loop(Clip.LOOP_CONTINUOUSLY);
            clip.start();
            isPlaying = true;
            
            System.out.println("Musik dimulai: " + filePath);
        } catch (UnsupportedAudioFileException | IOException | LineUnavailableException e) {
            if (!isPlaying) {
                System.err.println("Error memutar musik: " + e.getMessage());
                System.out.println("Game akan berjalan tanpa musik.");
            }
        }
    }
    
    /**
     * Menghentikan musik
     */
    public void stopMusic() {
        if (clip != null && isPlaying) {
            clip.stop();
            clip.close();
            isPlaying = false;
        }
    }
    
    public boolean isPlaying() {
        return isPlaying;
    }
}

