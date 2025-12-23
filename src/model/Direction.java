package model;

/**
 * Arah gerak/tembak 8 arah (termasuk diagonal).
 *
 * - dxUnit/dyUnit adalah arah unit (-1, 0, 1)
 * - angleRad dipakai untuk rotasi sprite pada saat render
 *
 * Catatan sudut:
 * - 0 rad   = menghadap kanan
 * - +PI/2   = menghadap bawah (karena koordinat layar: Y makin besar ke bawah)
 * - -PI/2   = menghadap atas
 */
public enum Direction {
    RIGHT(1, 0, 0.0),
    UP_RIGHT(1, -1, -Math.PI / 4.0),
    UP(0, -1, -Math.PI / 2.0),
    UP_LEFT(-1, -1, -3.0 * Math.PI / 4.0),
    LEFT(-1, 0, Math.PI),
    DOWN_LEFT(-1, 1, 3.0 * Math.PI / 4.0),
    DOWN(0, 1, Math.PI / 2.0),
    DOWN_RIGHT(1, 1, Math.PI / 4.0);

    private final int dxUnit;
    private final int dyUnit;
    private final double angleRad;

    Direction(int dxUnit, int dyUnit, double angleRad) {
        this.dxUnit = dxUnit;
        this.dyUnit = dyUnit;
        this.angleRad = angleRad;
    }

    public int dxUnit() {
        return dxUnit;
    }

    public int dyUnit() {
        return dyUnit;
    }

    public double angleRad() {
        return angleRad;
    }

    /**
     * Buat arah dari input gerak.
     * dx/dy diharapkan sudah dinormalisasi ke -1/0/1 (atau nilai apapun; yang penting tandanya).
     */
    public static Direction fromDelta(int dx, int dy, Direction fallback) {
        int sx = Integer.compare(dx, 0);
        int sy = Integer.compare(dy, 0);

        if (sx == 0 && sy == 0) return fallback;

        if (sx == 1 && sy == 0) return RIGHT;
        if (sx == 1 && sy == -1) return UP_RIGHT;
        if (sx == 0 && sy == -1) return UP;
        if (sx == -1 && sy == -1) return UP_LEFT;
        if (sx == -1 && sy == 0) return LEFT;
        if (sx == -1 && sy == 1) return DOWN_LEFT;
        if (sx == 0 && sy == 1) return DOWN;
        if (sx == 1 && sy == 1) return DOWN_RIGHT;

        return fallback;
    }
}

