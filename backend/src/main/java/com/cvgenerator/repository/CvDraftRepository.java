package com.cvgenerator.repository;

import com.cvgenerator.entity.CvDraft;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CvDraftRepository extends JpaRepository<CvDraft, Long> {
    Optional<CvDraft> findByUserId(Long userId);
}
