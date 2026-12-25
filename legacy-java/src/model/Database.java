package model;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Kelas untuk mengelola koneksi dan operasi database
 */
public class Database {
    private static final String DB_URL = "jdbc:sqlite:game.db";
    private Connection connection;
    
    public Database() {
        initializeDatabase();
    }
    
    /**
     * Inisialisasi database dan membuat tabel jika belum ada
     */
    private void initializeDatabase() {
        try {
            connection = DriverManager.getConnection(DB_URL);
            createTable();
        } catch (SQLException e) {
            System.err.println("Error initializing database: " + e.getMessage());
        }
    }
    
    /**
     * Membuat tabel tbenefit jika belum ada
     */
    private void createTable() {
        String sql = "CREATE TABLE IF NOT EXISTS tbenefit (" +
                     "username TEXT PRIMARY KEY, " +
                     "skor INTEGER DEFAULT 0, " +
                     "peluru_meleset INTEGER DEFAULT 0, " +
                     "sisa_peluru INTEGER DEFAULT 0" +
                     ")";
        
        try (Statement stmt = connection.createStatement()) {
            stmt.execute(sql);
        } catch (SQLException e) {
            System.err.println("Error creating table: " + e.getMessage());
        }
    }
    
    /**
     * Mendapatkan semua data dari tabel tbenefit
     */
    public List<PlayerData> getAllPlayers() {
        List<PlayerData> players = new ArrayList<>();
        String sql = "SELECT * FROM tbenefit ORDER BY skor DESC";
        
        try (Statement stmt = connection.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                PlayerData player = new PlayerData(
                    rs.getString("username"),
                    rs.getInt("skor"),
                    rs.getInt("peluru_meleset"),
                    rs.getInt("sisa_peluru")
                );
                players.add(player);
            }
        } catch (SQLException e) {
            System.err.println("Error getting players: " + e.getMessage());
        }
        
        return players;
    }
    
    /**
     * Mencari player berdasarkan username
     */
    public PlayerData getPlayer(String username) {
        String sql = "SELECT * FROM tbenefit WHERE username = ?";
        
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setString(1, username);
            ResultSet rs = pstmt.executeQuery();
            
            if (rs.next()) {
                return new PlayerData(
                    rs.getString("username"),
                    rs.getInt("skor"),
                    rs.getInt("peluru_meleset"),
                    rs.getInt("sisa_peluru")
                );
            }
        } catch (SQLException e) {
            System.err.println("Error getting player: " + e.getMessage());
        }
        
        return null;
    }
    
    /**
     * Menyimpan player baru ke database
     */
    public void insertPlayer(String username) {
        String sql = "INSERT INTO tbenefit (username, skor, peluru_meleset, sisa_peluru) VALUES (?, 0, 0, 0)";
        
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setString(1, username);
            pstmt.executeUpdate();
        } catch (SQLException e) {
            System.err.println("Error inserting player: " + e.getMessage());
        }
    }
    
    /**
     * Update data player setelah permainan selesai
     */
    public void updatePlayer(String username, int skor, int peluruMeleset, int sisaPeluru) {
        String sql = "UPDATE tbenefit SET skor = skor + ?, peluru_meleset = peluru_meleset + ?, sisa_peluru = ? WHERE username = ?";
        
        try (PreparedStatement pstmt = connection.prepareStatement(sql)) {
            pstmt.setInt(1, skor);
            pstmt.setInt(2, peluruMeleset);
            pstmt.setInt(3, sisaPeluru);
            pstmt.setString(4, username);
            pstmt.executeUpdate();
        } catch (SQLException e) {
            System.err.println("Error updating player: " + e.getMessage());
        }
    }
    
    /**
     * Menutup koneksi database
     */
    public void close() {
        try {
            if (connection != null) {
                connection.close();
            }
        } catch (SQLException e) {
            System.err.println("Error closing database: " + e.getMessage());
        }
    }
}

