package com.cvgenerator.repository;

import com.cvgenerator.entity.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {
    boolean existsByFileNameAndUser_Email(String fileName, String email);
}
