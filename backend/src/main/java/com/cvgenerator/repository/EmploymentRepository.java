package com.cvgenerator.repository;

import com.cvgenerator.entity.Employment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmploymentRepository extends JpaRepository<Employment, Long> {
    Optional<Employment> findByIdAndUserId(Long id, Long userId);
}
