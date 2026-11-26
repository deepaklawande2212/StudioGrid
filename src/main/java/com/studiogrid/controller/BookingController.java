package com.studiogrid.controller;

import com.studiogrid.model.Booking;
import com.studiogrid.model.Studio;
import com.studiogrid.repository.BookingRepository;
import com.studiogrid.repository.StudioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository bookingRepo;
    private final StudioRepository studioRepo;

    public BookingController(BookingRepository bookingRepo, StudioRepository studioRepo) {
        this.bookingRepo = bookingRepo;
        this.studioRepo = studioRepo;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        if (booking.getEndHour() <= booking.getStartHour()) {
            return ResponseEntity.badRequest().body(Map.of("message", "End hour must be after start hour"));
        }
        Studio studio = studioRepo.findById(booking.getStudioId()).orElseThrow();
        int hours = booking.getEndHour() - booking.getStartHour();
        booking.setTotalAmount(hours * studio.getHourlyRate());
        booking.setStatus("PENDING");
        return ResponseEntity.ok(bookingRepo.save(booking));
    }

    @GetMapping("/creator/{creatorId}")
    public List<Booking> getCreatorBookings(@PathVariable Long creatorId) {
        return bookingRepo.findByCreatorIdOrderByIdDesc(creatorId);
    }

    @GetMapping("/owner/{ownerId}")
    public List<Booking> getOwnerBookings(@PathVariable Long ownerId) {
        List<Long> studioIds = studioRepo.findByOwnerId(ownerId)
                .stream().map(Studio::getId).toList();
        if (studioIds.isEmpty()) return Collections.emptyList();
        return bookingRepo.findByStudioIdInOrderByIdDesc(studioIds);
    }

    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingRepo.findAll();
    }

    @PutMapping("/{id}/status")
    public Booking updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Booking booking = bookingRepo.findById(id).orElseThrow();
        booking.setStatus(body.get("status"));
        return bookingRepo.save(booking);
    }
}