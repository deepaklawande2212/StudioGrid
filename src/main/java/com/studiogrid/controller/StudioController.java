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
    public List<Studio> getAllStudios() {
        return studioRepo.findAll();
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