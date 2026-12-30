package com.sportify.catalog;

import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import static com.sportify.catalog.SportSummary.Status.*;

@Service
public class SportService {
    public List<SportSummary> listSports(SportSummary.Status status) {
        if (status == null) return listSports();
        return listSports().stream().filter(sport -> sport.status() == status).toList();
    }

    public Optional<SportSummary> findBySlug(String slug) {
        return listSports().stream()
            .filter(sport -> sport.slug().equals(slug))
            .findFirst();
    }

    public List<SportSummary> listSports() {
        return List.of(
            new SportSummary("cricket", "Cricket", ACTIVE),
            new SportSummary("football", "Football", COMING_SOON),
            new SportSummary("basketball", "Basketball", COMING_SOON),
            new SportSummary("formula-1", "Formula 1", COMING_SOON),
            new SportSummary("tennis", "Tennis", COMING_SOON),
            new SportSummary("kabaddi", "Kabaddi", COMING_SOON)
        );
    }
}
