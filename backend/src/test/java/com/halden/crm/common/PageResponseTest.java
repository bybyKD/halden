package com.halden.crm.common;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PageResponseTest {

    @Test
    void paginatesContent() {
        List<Integer> all = List.of(1, 2, 3, 4, 5);

        PageResponse<Integer> page = PageResponse.of(all, 1, 2);

        assertEquals(List.of(3, 4), page.content());
        assertEquals(5, page.totalElements());
        assertEquals(3, page.totalPages());
        assertEquals(1, page.page());
    }

    @Test
    void clampsPagePastEnd() {
        PageResponse<Integer> page = PageResponse.of(List.of(1, 2, 3), 5, 2);

        assertEquals(List.of(), page.content());
        assertEquals(0, page.totalElements() - 3);
    }
}
