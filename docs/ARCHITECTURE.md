# ARCHITECTURE

One Spring Boot application serves a separate Vite client. The catalogue controller delegates to a service. BattingController reads a snapshot at startup and HistoryController serves allowlisted resources. The repository layer in the [design draft](Sportify-Architecture.md) is planned. Use Java 17 today.
