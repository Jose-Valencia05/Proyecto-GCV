package com.cvgenerator.repository;

import com.cvgenerator.entity.Summary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SummaryRepository extends JpaRepository<Summary, Long> {
    List<Summary> findByUserIdOrderByIdAsc(Long userId);
    List<Summary> findByUserIdAndIsActiveTrue(Long userId);
    Optional<Summary> findByIdAndUserId(Long id, Long userId);
}
