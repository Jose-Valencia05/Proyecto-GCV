package com.cvgenerator.repository; import com.cvgenerator.entity.Tag; import org.springframework.data.jpa.repository.JpaRepository; import java.util.Optional; import java.util.List;

public interface TagRepository extends JpaRepository<Tag, Long> {
    List<Tag> findByUserId(Long userId);
    Optional<Tag> findByTagName(String tagName);
}
