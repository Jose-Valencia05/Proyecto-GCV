package com.cvgenerator.repository;

import com.cvgenerator.entity.Tag;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag, Long> {
    List<Tag> findByUserId(Long userId);
    List<Tag> findByUserIdAndIdIn(Long userId, Collection<Long> ids);
    Optional<Tag> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndTagName(Long userId, String tagName);
    boolean existsByUserIdAndTagNameAndIdNot(Long userId, String tagName, Long id);
}
