package com.studiogrid.repository;

import com.studiogrid.model.Studio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudioRepository extends JpaRepository<Studio, Long> {
    List<Studio> findByOwnerId(Long ownerId);
}