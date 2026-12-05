package al.bookingfashion.backend.product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // Dyqani: vetem produktet ne shitje
    List<Product> findByActiveTrueOrderByCreatedAtDesc();

    Optional<Product> findBySlugAndActiveTrue(String slug);

    // Paneli: te gjitha produktet
    List<Product> findAllByOrderByCreatedAtDesc();

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    long countByActiveTrue();

    long countByFeaturedTrue();

    long countByOldPriceIsNotNull();
}