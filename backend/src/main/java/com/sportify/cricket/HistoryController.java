package com.sportify.cricket;

import java.util.Set;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class HistoryController {
    private static final Set<String> FILES = Set.of("formats", "IPL",
        "Men-Test", "Men-ODI", "Men-T20I", "Women-Test", "Women-ODI", "Women-T20I");

    @GetMapping(value = "/api/v1/cricket/history/{group}", produces = "application/json")
    public ClassPathResource history(@PathVariable("group") String group) {
        if (!FILES.contains(group)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return new ClassPathResource("history/" + group + ".json");
    }
}
