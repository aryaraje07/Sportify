package com.sportify;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sportify.cricket.HistoryController;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class HistoryControllerTest {
    @Test
    void archivedFormatsServeYearlyRecords() throws Exception {
        var mvc = MockMvcBuilders.standaloneSetup(new HistoryController()).build();
        var mapper = new ObjectMapper();
        var base = "/api/v1/cricket/history/";
        var formats = mapper.readTree(mvc.perform(get(base + "formats"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray());
        assertEquals(7, formats.size());
        for (var format : formats) {
            String group = format.get("group").asText();
            var rows = mapper.readTree(mvc.perform(get(base + group))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray());
            assertFalse(rows.isEmpty());
            int total = 0;
            for (var row : rows) {
                if (row.get("id").asText().equals("SR Tendulkar|India")) {
                    total += row.get("runs").asInt();
                }
            }
            if (group.equals("Men-ODI")) assertEquals(18426, total);
            if (group.equals("Men-Test")) assertEquals(15921, total);
        }
        mvc.perform(get(base + "unknown")).andExpect(status().isNotFound());
    }
}
