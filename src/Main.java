import view.MainMenuView;
import presenter.GamePresenter;
import javax.swing.SwingUtilities;

/**
 * Saya [nama] mengerjakan evaluasi Tugas Masa Depan dalam mata kuliah 
 * Desain dan Pemrograman Berorientasi Objek untuk keberkahanNya maka 
 * saya tidak melakukan kecurangan seperti yang telah dispesifikasikan. Aamiin.
 * 
 * Main class untuk menjalankan aplikasi game Hide and Seek The Challenge
 */
public class Main {
    public static void main(String[] args) {
        SwingUtilities.invokeLater(new Runnable() {
            @Override
            public void run() {
                MainMenuView mainMenuView = new MainMenuView();
                GamePresenter presenter = new GamePresenter(mainMenuView);
                mainMenuView.setVisible(true);
            }
        });
    }
}

