package com.sportify.cricket;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.List;
import org.springframework.core.io.ClassPathResource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BattingController {
    public record Batter(String name, String team, int runs, int balls, int innings) {}

    private final List<Batter> batters;

    public BattingController(ObjectMapper mapper) throws IOException {
        var snapshot = new ClassPathResource("ipl-2024.json");
        try (var input = snapshot.getInputStream()) {
            batters = List.of(mapper.readValue(input, Batter[].class));
        }
    }

    @GetMapping("/api/v1/cricket/editions/ipl-2024/batting")
    public List<Batter> batting() {
        return batters;
    }
}
