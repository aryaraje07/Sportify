package com.sportify;

import com.sportify.catalog.SportSummary;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CatalogueStartupTest {
    @Test
    void looksUpEveryListedSportBySlug(@Autowired TestRestTemplate client) {
        var catalogue = client.getForObject("/api/v1/sports", SportSummary[].class);
        assertNotNull(catalogue);
        assertEquals(6, catalogue.length);
        for (var sport : catalogue) {
            var response = client.getForEntity("/api/v1/sports/{slug}", SportSummary.class, sport.slug());
            assertEquals(HttpStatus.OK, response.getStatusCode());
            assertEquals(sport, response.getBody());
        }
    }

    @Test
    void unknownSportReturnsNotFound(@Autowired TestRestTemplate client) {
        var response = client.getForEntity("/api/v1/sports/unknown", String.class);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertFalse(response.hasBody());
    }

    @Test
    void servesCatalogueOverHttp(@Autowired TestRestTemplate client) {
        var response = client.getForEntity("/api/v1/sports", SportSummary[].class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        var sports = response.getBody();
        assertNotNull(sports);
        assertEquals(6, sports.length);
    }
}
