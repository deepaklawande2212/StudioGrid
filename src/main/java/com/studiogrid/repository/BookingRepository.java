package com.studiogrid.repository;

import com.studiogrid.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCreatorIdOrderByIdDesc(Long creatorId);
    List<Booking> findByStudioIdInOrderByIdDesc(List<Long> studioIds);

    @Query("""
        SELECT b FROM Booking b
        WHERE b.studioId = :studioId
          AND b.bookingDate = :bookingDate
          AND b.status <> 'CANCELLED'
          AND b.status <> 'REJECTED'
          AND b.startHour < :endHour
          AND b.endHour > :startHour
        """)
    List<Booking> findOverlappingBookings(
            @Param("studioId") Long studioId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("startHour") Integer startHour,
            @Param("endHour") Integer endHour
    );
}