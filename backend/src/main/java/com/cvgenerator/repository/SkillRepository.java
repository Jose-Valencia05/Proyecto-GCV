package com.cvgenerator.repository;

import com.cvgenerator.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SkillRepository extends JpaRepository<Skill, Long> {
    Optional<Skill> findFirstByNameAndUserIdAndCategoryIdOrderByIdAsc(String name, Long userId, Long categoryId);
}
