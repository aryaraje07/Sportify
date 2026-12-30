package com.sportify;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sportify.cricket.BattingController;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BattingControllerTest {
    @Test
    void seasonSnapshotHasDistinctBattersAndPublishedLeaders() throws Exception {
        var rows = new BattingController(new ObjectMapper()).batting();
        assertEquals(170, rows.size());
        assertEquals(170, rows.stream().map(b -> b.name()).distinct().count());
        assertEquals(10, rows.stream().map(b -> b.team()).distinct().count());
        assertTrue(rows.stream().allMatch(b -> b.balls() > 0 && b.innings() > 0 && b.runs() >= 0));
        assertEquals("Virat Kohli", rows.get(0).name());
        assertEquals(741, rows.get(0).runs());
        assertEquals(479, rows.get(0).balls());
        assertEquals(15, rows.get(0).innings());
        assertEquals(583, rows.get(1).runs());
        assertEquals(573, rows.get(2).runs());
    }
}
