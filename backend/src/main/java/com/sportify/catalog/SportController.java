package com.sportify.catalog;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SportController {
    private final SportService service;

    public SportController(SportService service) {
        this.service = service;
    }

    @GetMapping("/api/v1/sports")
    public List<SportSummary> sports(@RequestParam(name = "status", required = false) SportSummary.Status status) {
        return service.listSports(status);
    }

    @GetMapping("/api/v1/sports/{slug}")
    public ResponseEntity<SportSummary> sport(@PathVariable("slug") String slug) {
        return ResponseEntity.of(service.findBySlug(slug));
    }
}
 
