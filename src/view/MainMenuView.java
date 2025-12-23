package view;

import model.Database;
import model.PlayerData;
import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.awt.event.ActionListener;
import java.util.List;

/**
 * View untuk menu utama yang menampilkan data dari database
 */
public class MainMenuView extends JFrame {
    private JTable table;
    private DefaultTableModel tableModel;
    private JTextField usernameField;
    private JButton playButton;
    private JButton quitButton;
    private Database database;
    
    public MainMenuView() {
        database = new Database();
        initializeUI();
        loadData();
    }
    
    private void initializeUI() {
        setTitle("HIDE AND SEEK THE CHALLENGE");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(800, 600);
        setLocationRelativeTo(null);
        setResizable(false);
        
        // Main panel
        JPanel mainPanel = new JPanel(new BorderLayout());
        mainPanel.setBackground(new Color(20, 20, 40));
        
        // Title
        JLabel titleLabel = new JLabel("HIDE AND SEEK THE CHALLENGE", JLabel.CENTER);
        titleLabel.setFont(new Font("Arial", Font.BOLD, 24));
        titleLabel.setForeground(Color.WHITE);
        titleLabel.setBorder(BorderFactory.createEmptyBorder(20, 0, 20, 0));
        mainPanel.add(titleLabel, BorderLayout.NORTH);
        
        // Center panel with table
        JPanel centerPanel = new JPanel(new BorderLayout());
        centerPanel.setBackground(new Color(20, 20, 40));
        
        // Table
        String[] columnNames = {"Username", "Skor", "Peluru Meleset", "Sisa Peluru"};
        tableModel = new DefaultTableModel(columnNames, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                return false;
            }
        };
        table = new JTable(tableModel);
        table.setFont(new Font("Arial", Font.PLAIN, 12));
        table.setRowHeight(25);
        table.setBackground(Color.WHITE);
        table.setForeground(Color.BLACK);
        table.getTableHeader().setFont(new Font("Arial", Font.BOLD, 12));
        table.getTableHeader().setBackground(new Color(100, 100, 150));
        table.getTableHeader().setForeground(Color.WHITE);
        
        JScrollPane scrollPane = new JScrollPane(table);
        scrollPane.setBorder(BorderFactory.createTitledBorder(
            BorderFactory.createLineBorder(Color.GRAY),
            "Leaderboard",
            0, 0,
            new Font("Arial", Font.BOLD, 14),
            Color.WHITE
        ));
        scrollPane.setBackground(new Color(20, 20, 40));
        centerPanel.add(scrollPane, BorderLayout.CENTER);
        
        // Username input panel
        JPanel inputPanel = new JPanel(new FlowLayout());
        inputPanel.setBackground(new Color(20, 20, 40));
        JLabel usernameLabel = new JLabel("Username:");
        usernameLabel.setForeground(Color.WHITE);
        usernameLabel.setFont(new Font("Arial", Font.PLAIN, 14));
        usernameField = new JTextField(20);
        usernameField.setFont(new Font("Arial", Font.PLAIN, 14));
        inputPanel.add(usernameLabel);
        inputPanel.add(usernameField);
        centerPanel.add(inputPanel, BorderLayout.SOUTH);
        
        mainPanel.add(centerPanel, BorderLayout.CENTER);
        
        // Button panel
        JPanel buttonPanel = new JPanel(new FlowLayout());
        buttonPanel.setBackground(new Color(20, 20, 40));
        buttonPanel.setBorder(BorderFactory.createEmptyBorder(20, 0, 20, 0));
        
        playButton = new JButton("Play");
        playButton.setFont(new Font("Arial", Font.BOLD, 16));
        playButton.setPreferredSize(new Dimension(120, 40));
        playButton.setBackground(new Color(0, 150, 0));
        playButton.setForeground(Color.WHITE);
        playButton.setFocusPainted(false);
        
        quitButton = new JButton("Quit");
        quitButton.setFont(new Font("Arial", Font.BOLD, 16));
        quitButton.setPreferredSize(new Dimension(120, 40));
        quitButton.setBackground(new Color(150, 0, 0));
        quitButton.setForeground(Color.WHITE);
        quitButton.setFocusPainted(false);
        
        buttonPanel.add(playButton);
        buttonPanel.add(quitButton);
        
        mainPanel.add(buttonPanel, BorderLayout.SOUTH);
        
        add(mainPanel);
    }
    
    /**
     * Load data dari database ke tabel
     */
    public void loadData() {
        tableModel.setRowCount(0);
        List<PlayerData> players = database.getAllPlayers();
        
        for (PlayerData player : players) {
            Object[] row = {
                player.getUsername(),
                player.getSkor(),
                player.getPeluruMeleset(),
                player.getSisaPeluru()
            };
            tableModel.addRow(row);
        }
    }
    
    public String getUsername() {
        return usernameField.getText().trim();
    }
    
    public void setPlayButtonListener(ActionListener listener) {
        playButton.addActionListener(listener);
    }
    
    public void setQuitButtonListener(ActionListener listener) {
        quitButton.addActionListener(listener);
    }
    
    public Database getDatabase() {
        return database;
    }
    
    public void showMessage(String message) {
        JOptionPane.showMessageDialog(this, message);
    }
}

