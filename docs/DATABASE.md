# DATABASE

No datasource, JPA, Flyway or migrations yet. Catalogue entries live in Java and cricket snapshots in backend/src/main/resources. Review the [logical schema and scoring tests](Sportify-Database.md) before phase 2. Archive labels cannot serve as permanent player IDs.
Local compose.yaml defines PostgreSQL 16 with persistent storage on loopback 5432. SPORTIFY_DB_PASSWORD is required. Compose validation passed. Engine unavailable during audit, no schema applied.
