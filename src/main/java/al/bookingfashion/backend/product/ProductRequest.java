package al.bookingfashion.backend.product;

import jakarta.validation.constraints.*;

/** Te dhenat qe vijne nga forma e panelit kur shtohet ose ndryshohet nje produkt. */
public record ProductRequest(

        @NotBlank(message = "Emri është i detyrueshëm.")
        @Size(max = 120, message = "Emri mund të ketë deri në 120 karaktere.")
        String name,

        @Size(max = 3000, message = "Përshkrimi është shumë i gjatë.")
        String description,

        @NotBlank(message = "Zgjidh kategorinë.")
        @Pattern(regexp = "fustane|bluza|triko|xhaketa|pantallona|kostume", message = "Kategori e panjohur.")
        String category,

        @NotBlank(message = "Zgjidh për kë është.")
        @Pattern(regexp = "femra|meshkuj|unisex", message = "Vlerë e panjohur.")
        String gender,

        @Size(max = 40, message = "Emri i ngjyrës është shumë i gjatë.")
        String colorName,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Shkruaje ngjyrën si #1A2B3C.")
        String colorHex,

        @Size(max = 120, message = "Materiali është shumë i gjatë.")
        String material,

        @NotNull(message = "Shkruaj çmimin.")
        @Min(value = 1, message = "Çmimi duhet të jetë të paktën 1 Lek.")
        Integer price,

        @Min(value = 1, message = "Çmimi i vjetër duhet të jetë të paktën 1 Lek.")
        Integer oldPrice,

        @Size(max = 500, message = "Linku është shumë i gjatë.")
        @Pattern(regexp = "^(https?://.*)?$", message = "Linku i fotos duhet të fillojë me http:// ose https://.")
        String imageUrl,

        boolean featured,

        boolean active
) {}