package com.sportify;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;


class SportControllerTest {
    @Test
    void filtersCatalogueByAvailability() throws Exception {
        mvc.perform(get("/api/v1/sports").param("status", "ACTIVE"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].slug", containsInAnyOrder("cricket", "football")));
        mvc.perform(get("/api/v1/sports").param("status", "COMING_SOON"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].slug", containsInAnyOrder(
                "basketball", "formula-1", "tennis", "kabaddi")));
    }

    @Test
    void rejectsUnsupportedStatus() throws Exception {
        mvc.perform(get("/api/v1/sports").param("status", "INVALID"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void lookupRequiresExactCase() throws Exception {
        mvc.perform(get("/api/v1/sports/Cricket")).andExpect(status().isNotFound());
    }

    private final MockMvc mvc = org.springframework.test.web.servlet.setup.MockMvcBuilders
        .standaloneSetup(new com.sportify.catalog.SportController(new com.sportify.catalog.SportService()))
        .build();

    @Test
    void cricketAndFootballHaveReadableNamesAndStableSlugs() throws Exception {
        mvc.perform(get("/api/v1/sports"))
            .andExpect(status().isOk())
            .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$[?(@.slug == 'cricket')].displayName", contains("Cricket")))
            .andExpect(jsonPath("$[?(@.slug == 'football')].displayName", contains("Football")));
    }

    @Test
    void catalogueHasSixDistinctSportsWithTwoActive() throws Exception {
        mvc.perform(get("/api/v1/sports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].slug", containsInAnyOrder(
                "cricket", "football", "basketball", "formula-1", "tennis", "kabaddi")))
            .andExpect(jsonPath("$[?(@.status == 'ACTIVE')].slug", containsInAnyOrder("cricket", "football")))
            .andExpect(jsonPath("$[?(@.status == 'COMING_SOON')]", hasSize(4)));
    }
}

