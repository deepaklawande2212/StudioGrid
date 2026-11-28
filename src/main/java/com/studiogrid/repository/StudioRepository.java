package com.studiogrid.repository;

import com.studiogrid.model.Studio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudioRepository extends JpaRepository<Studio, Long> {
    List<Studio> findByOwnerId(Long ownerId);

    @Query("""
        SELECT s FROM Studio s
        WHERE (:city IS NULL OR :city = ''
               OR LOWER(s.city) LIKE LOWER(CONCAT('%', :city, '%'))
               OR LOWER(s.description) LIKE LOWER(CONCAT('%', :city, '%')))
          AND (:setType IS NULL OR :setType = '' OR :setType = 'ALL'
               OR s.setType = :setType)
          AND (:maxRate IS NULL OR s.hourlyRate <= :maxRate)
        ORDER BY s.id DESC
        """)
    List<Studio> searchStudios(
            @Param("city") String city,
            @Param("setType") String setType,
            @Param("maxRate") Double maxRate
    );
}