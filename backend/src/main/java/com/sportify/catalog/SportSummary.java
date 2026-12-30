package com.sportify.catalog;

public record SportSummary(String slug, String displayName, Status status) {
    public enum Status { ACTIVE, COMING_SOON }
}
