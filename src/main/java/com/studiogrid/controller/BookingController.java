package com.studiogrid.controller;

import com.studiogrid.model.Booking;
import com.studiogrid.model.Studio;
import com.studiogrid.repository.BookingRepository;
import com.studiogrid.repository.StudioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private static final Set<String> ALLOWED_PAYMENT_METHODS = Set.of(
            "UPI", "CARD", "NETBANKING", "OFFLINE"
    );

    private final BookingRepository bookingRepo;
    private final StudioRepository studioRepo;

    public BookingController(BookingRepository bookingRepo, StudioRepository studioRepo) {
        this.bookingRepo = bookingRepo;
        this.studioRepo = studioRepo;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        Integer startHour = booking.getStartHour();
        Integer endHour = booking.getEndHour();
        Long studioId = booking.getStudioId();
        LocalDate bookingDate = booking.getBookingDate();

        if (startHour == null || endHour == null || studioId == null || bookingDate == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Studio, date, start hour, and end hour are required"));
        }

        // Operating / booking window check (09:00 to 22:00)
        if (startHour < 9 || endHour > 22 || endHour <= startHour) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Booking hours must be between 09:00 and 22:00 with end hour after start hour"));
        }

        // Double-booking overlap check
        List<Booking> conflicts = bookingRepo.findOverlappingBookings(
                studioId,
                bookingDate,
                startHour,
                endHour
        );
        if (!conflicts.isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Selected slot overlaps with an existing booking on " + bookingDate));
        }

        Studio studio = studioRepo.findById(studioId).orElseThrow();
        int hours = endHour - startHour;
        booking.setTotalAmount(hours * studio.getHourlyRate());
        booking.setStatus("PENDING");
        booking.setPaymentStatus("UNPAID");
        booking.setPaymentMethod(null);
        booking.setPaymentRef(null);
        booking.setPaidAt(null);
        return ResponseEntity.ok(bookingRepo.save(booking));
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<?> simulatePayment(@PathVariable Long id,
                                             @RequestBody(required = false) Map<String, String> body) {
        Booking booking = bookingRepo.findById(id).orElseThrow();

        if (!"APPROVED".equalsIgnoreCase(booking.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Payment is available only after the studio owner approves the booking (current status: " + booking.getStatus() + ")"));
        }

        if ("PAID".equalsIgnoreCase(booking.getPaymentStatus())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Booking is already paid and completed (" + booking.getPaymentRef() + ")"));
        }

        String requestedMethod = (body != null && body.get("paymentMethod") != null && !body.get("paymentMethod").isBlank())
                ? body.get("paymentMethod").trim().toUpperCase(Locale.ROOT)
                : "UPI";

        if (!ALLOWED_PAYMENT_METHODS.contains(requestedMethod)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Unsupported payment method: " + requestedMethod));
        }

        String shortCode = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(Locale.ROOT);
        booking.setPaymentMethod(requestedMethod);
        booking.setPaymentStatus("PAID");
        booking.setPaymentRef("SIM-PAY-" + booking.getId() + "-" + shortCode);
        booking.setPaidAt(LocalDateTime.now());
        booking.setStatus("COMPLETED");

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
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Booking booking = bookingRepo.findById(id).orElseThrow();
        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Status is required"));
        }
        String normalizedStatus = newStatus.trim().toUpperCase(Locale.ROOT);

        if ("COMPLETED".equalsIgnoreCase(booking.getStatus())
                && ("CANCELLED".equals(normalizedStatus) || "REJECTED".equals(normalizedStatus))) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Completed and paid bookings cannot be cancelled or rejected"));
        }

        booking.setStatus(normalizedStatus);

        if (("CANCELLED".equals(normalizedStatus) || "REJECTED".equals(normalizedStatus))
                && "PAID".equalsIgnoreCase(booking.getPaymentStatus())) {
            booking.setPaymentStatus("REFUNDED");
        }

        return ResponseEntity.ok(bookingRepo.save(booking));
    }
}