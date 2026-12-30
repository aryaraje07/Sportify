# Lesson 02 — Follow one request through Sportify

Open **SportController.java** in VS Code. In the integrated PowerShell terminal, try the running lesson instance.

```powershell
curl.exe -i http://127.0.0.1:18080/api/v1/sports
```

## 1. Read the API

An API is an agreement between programs. Our future React home page can ask for sports without knowing how Java stores them. REST is a style of API design that treats things like the sports catalogue as resources. Each request carries enough information to understand it independently.

HTTP is the protocol for exchanging requests and responses. An endpoint pairs a method with a path. GET reads a resource, /api/v1 identifies the first API version and /sports identifies the collection. The port selects the local server. The -i flag shows response headers as well as the body.

Look for 200 (success), Content-Type (the body format) and application/json (JSON data). JSON uses square brackets for a list and braces for an object. One item looks like this.

```json
{"slug":"football","displayName":"Football","status":"COMING_SOON"}
```

The slug is a stable identifier. The display name is the label. The status tells React whether to enable the card. Football belongs in a successful response even while its features are unavailable.

## 2. Follow the controller

An annotation is a Java label that a framework can inspect. Spring uses these labels to decide which objects to create and which method handles a request.

- @SpringBootApplication on SportifyApplication enables automatic setup, lets the class provide configuration and starts component scanning. Scanning searches com.sportify and its subpackages for labelled classes.
- @RestController registers the class as a web controller and writes method results into the HTTP response body.
- @GetMapping("/api/v1/sports") routes a matching GET to sports(). The method name itself is invisible to clients.
- @Service registers SportService as the object responsible for catalogue decisions.

In sports(), place the cursor on listSports and press F12 to jump to its definition. List<SportSummary> means a list whose elements are SportSummary values. List.of creates a list that cannot be edited in place. A record groups named data fields and supplies accessors. An enum limits status to predefined choices. Spring uses Jackson to serialize the returned Java values, meaning it turns them into JSON.

## 3. Who calls the constructor?

```java
private final SportService service;

public SportController(SportService service) {
    this.service = service;
}
```

SportService is a dependency because the controller needs it to work. A Spring-managed object is called a bean. At startup Spring creates the service bean and passes it into the controller's constructor. Supplying a dependency from outside is dependency injection. Spring automatically uses the only constructor, so no @Autowired annotation is needed. That annotation explicitly marks an injection point.

The constructor runs when the controller is created. The sports() method runs on each matching request. The private field belongs to the controller, final prevents reassignment, and this.service names the field while service on the right names the incoming argument.

Find new SportController in SportControllerTest.java. Here the test supplies the service itself. MockMvc simulates an HTTP request in memory. This checks routing and JSON. Starting the application separately checks that Spring can assemble the objects.

## 4. Your exercise

@Test tells JUnit to run a method as a test. In cricketCardHasAReadableNameAndStableSlug, perform sends the simulated request and andExpect checks a result. MediaType.APPLICATION_JSON represents the expected format. The JSONPath expression starts at the root ($), filters items by the current item's (@) slug and selects their display names. contains checks the exact sequence of matches.

Add one more andExpect to that test. Select the football slug and check that its displayName is Football. Rename the method to describe both cards. Avoid depending on array order. Run the tests with an intentionally wrong expected label, read the failure, then correct it and run again. Leave production code unchanged.

Review question — If you rename sports() to catalogue() and leave @GetMapping unchanged, what URL will React call, and why?

## VS Code terminal fallback

If PowerShell blocks run.ps1, open a terminal in the folder containing run.ps1. These commands use the cached Maven installation on this laptop. Run the setup in each new terminal.

```powershell
Set-Location backend
$maven = Get-ChildItem "$HOME/.m2/wrapper/dists" -Filter mvn.cmd -Recurse | Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
$repo = "-Dmaven.repo.local=$HOME/.m2/repository"
& $maven -o $repo '-Dmaven-surefire-plugin.version=3.0.0' '-Djunit-jupiter.version=5.10.1' test
```

Maven builds and tests Java projects. The -o option uses cached dependencies offline. If the lesson server is stopped, use the same terminal to start it on the alternate port. Stop it with Ctrl+C.

```powershell
& $maven -o $repo spring-boot:run '-Dspring-boot.run.arguments=--server.port=18080'
```

## Startup and request handling

Java calls main in SportifyApplication. SpringApplication.run(SportifyApplication.class, args) builds the application context, the container managing beans. @SpringBootApplication combines configuration, automatic configuration based on available libraries and component scanning. The Web starter supplies Spring MVC, embedded Tomcat and Jackson. Spring creates and connects the service and controller. This control over object creation is inversion of control (IoC).

Tomcat accepts HTTP. Spring MVC's DispatcherServlet finds the matching method and calls sports(). The service returns six SportSummary records. Each record is a data transfer object (DTO), a small value carrying the fields the client needs. Spring selects a JSON message converter that uses Jackson to write the list as an array and each enum as a string.

CatalogueStartupTest uses @SpringBootTest with RANDOM_PORT to start the application on a free port. @Autowired asks Spring to supply TestRestTemplate, an HTTP client configured for that server. It reads JSON back into a Java array. Expect five passing tests.
