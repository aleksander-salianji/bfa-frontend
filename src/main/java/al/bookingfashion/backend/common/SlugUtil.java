package al.bookingfashion.backend.common;

import java.text.Normalizer;

public final class SlugUtil {

    private SlugUtil() {}

    /** "Fustan liri Dhërmi" -> "fustan-liri-dhermi" */
    public static String slugify(String text) {
        String s = text.toLowerCase().replace("ë", "e").replace("ç", "c");
        s = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        s = s.replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (s.isEmpty()) return "produkt";
        return s.length() > 120 ? s.substring(0, 120) : s;
    }
}