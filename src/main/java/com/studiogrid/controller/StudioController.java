package com.studiogrid.controller;

import com.studiogrid.model.Studio;
import com.studiogrid.repository.StudioRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/studios")
public class StudioController {

    private final StudioRepository studioRepo;

    public StudioController(StudioRepository studioRepo) {
        this.studioRepo = studioRepo;
    }

    @GetMapping
    public List<Studio> getAllStudios(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String setType,
            @RequestParam(required = false) String maxRate
    ) {
        String cleanCity = (city == null) ? "" : city.trim();
        String cleanType = (setType == null) ? "" : setType.trim();
        Double parsedMaxRate = null;

        if (maxRate != null && !maxRate.isBlank()) {
            try {
                parsedMaxRate = Double.parseDouble(maxRate.trim());
            } catch (NumberFormatException ignored) {
                parsedMaxRate = null;
            }
        }

        return studioRepo.searchStudios(cleanCity, cleanType, parsedMaxRate);
    }

    @GetMapping("/owner/{ownerId}")
    public List<Studio> getOwnerStudios(@PathVariable Long ownerId) {
        return studioRepo.findByOwnerId(ownerId);
    }

    @PostMapping
    public Studio createStudio(@RequestBody Studio studio) {
        if (studio.getImageUrl() == null || studio.getImageUrl().isBlank()) {
            studio.setImageUrl("https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80");
        }
        return studioRepo.save(studio);
    }

    @DeleteMapping("/{id}")
    public void deleteStudio(@PathVariable Long id) {
        studioRepo.deleteById(id);
    }
}