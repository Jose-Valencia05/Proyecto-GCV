package com.cvgenerator.repository;

import com.cvgenerator.entity.AcademicFormation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AcademicFormationRepository extends JpaRepository<AcademicFormation, Long> {
    Optional<AcademicFormation> findByIdAndUserId(Long id, Long userId);
}
