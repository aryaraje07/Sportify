param([switch]$Test)
$ErrorActionPreference = 'Stop'
$maven = Get-Command mvn.cmd -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -First 1
if (!$maven) {
    $maven = Get-ChildItem "$HOME/.m2/wrapper/dists" -Filter mvn.cmd -Recurse |
        Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if (!$maven) { throw 'Install Maven or run SportifyApplication from VS Code.' }
Push-Location "$PSScriptRoot/backend"
try {
    if ($Test) {
        & $maven -o '-Dmaven-surefire-plugin.version=3.0.0' '-Djunit-jupiter.version=5.10.1' test
    } else {
        & $maven -o spring-boot:run
    }
    if ($LASTEXITCODE) { throw 'Maven failed. Check the log above.' }
} finally { Pop-Location }
