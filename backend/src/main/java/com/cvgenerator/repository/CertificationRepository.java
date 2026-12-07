package com.cvgenerator.repository;

import com.cvgenerator.entity.Certification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CertificationRepository extends JpaRepository<Certification, Long> {
    Optional<Certification> findByIdAndUserId(Long id, Long userId);
}
