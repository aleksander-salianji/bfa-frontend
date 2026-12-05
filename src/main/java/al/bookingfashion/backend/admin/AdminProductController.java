package al.bookingfashion.backend.admin;

import al.bookingfashion.backend.common.SlugUtil;
import al.bookingfashion.backend.product.Product;
import al.bookingfashion.backend.product.ProductRepository;
import al.bookingfashion.backend.product.ProductRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductRepository productRepository;

    @GetMapping("/stats")
    public Map<String, Long> stats() {
        return Map.of(
                "products", productRepository.count(),
                "active", productRepository.countByActiveTrue(),
                "featured", productRepository.countByFeaturedTrue(),
                "onSale", productRepository.countByOldPriceIsNotNull()
        );
    }

    @GetMapping("/products")
    public List<Product> list() {
        return productRepository.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/products/{id}")
    public Product get(@PathVariable Long id) {
        return find(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(@Valid @RequestBody ProductRequest request) {
        Product product = new Product();
        apply(request, product);
        product.setSlug(uniqueSlug(request.name(), null));
        return productRepository.save(product);
    }

    @PutMapping("/products/{id}")
    public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        Product product = find(id);
        apply(request, product);
        product.setSlug(uniqueSlug(request.name(), id));
        return productRepository.save(product);
    }

    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        productRepository.delete(find(id));
    }

    private Product find(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produkti nuk u gjet."));
    }

    private void apply(ProductRequest r, Product p) {
        p.setName(r.name().trim());
        p.setDescription(r.description() == null ? "" : r.description().trim());
        p.setCategory(r.category());
        p.setGender(r.gender());
        p.setColorName(blankToNull(r.colorName()));
        p.setColorHex(r.colorHex() == null || r.colorHex().isBlank() ? "#888888" : r.colorHex().toUpperCase());
        p.setMaterial(blankToNull(r.material()));
        p.setPrice(r.price());
        // Cmimi i vjeter ruhet vetem nese eshte me i larte se cmimi aktual
        p.setOldPrice(r.oldPrice() != null && r.oldPrice() > r.price() ? r.oldPrice() : null);
        p.setImageUrl(blankToNull(r.imageUrl()));
        p.setFeatured(r.featured());
        p.setActive(r.active());
    }

    private String uniqueSlug(String name, Long id) {
        String base = SlugUtil.slugify(name);
        String slug = base;
        int i = 2;
        while (id == null ? productRepository.existsBySlug(slug) : productRepository.existsBySlugAndIdNot(slug, id)) {
            slug = base + "-" + i++;
        }
        return slug;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}