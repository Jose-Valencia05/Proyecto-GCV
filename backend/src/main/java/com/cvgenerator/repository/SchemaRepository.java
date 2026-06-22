package com.cvgenerator.repository;

import com.cvgenerator.entity.Schema;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SchemaRepository extends JpaRepository<Schema, Long> {
    Optional<Schema> findBySchemaName(String schemaName);
}
