param(
    [string]$PostgresBin = 'C:\Program Files\PostgreSQL\18\bin'
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$dataDir = Join-Path $projectRoot 'tmp\postgres-data'
$logFile = Join-Path $projectRoot 'tmp\postgres.log'
$envFile = Join-Path $projectRoot 'backend\.env'

if (-not (Test-Path (Join-Path $dataDir 'PG_VERSION'))) {
    throw 'Local database data is missing. Start the Compose PostgreSQL service or initialize a local cluster first.'
}

$databaseLine = Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
if (-not $databaseLine) { throw 'DATABASE_URL is missing from backend/.env.' }
$databaseUri = [uri]($databaseLine.Substring(13).Trim('"'))
$databaseUser = [uri]::UnescapeDataString($databaseUri.UserInfo.Split(':')[0])
$databasePassword = [uri]::UnescapeDataString($databaseUri.UserInfo.Substring($databaseUser.Length + 1))
$env:PGPASSWORD = $databasePassword

try {
    & (Join-Path $PostgresBin 'psql.exe') -h 127.0.0.1 -p $databaseUri.Port -U $databaseUser -d $databaseUri.AbsolutePath.TrimStart('/') -w -tAc 'select 1' *> $null
    if ($LASTEXITCODE -eq 0) {
        Write-Output "FormFlow database is already available on port $($databaseUri.Port)."
        return
    }

    & (Join-Path $PostgresBin 'pg_ctl.exe') -D $dataDir -l $logFile -o "-p $($databaseUri.Port) -h 127.0.0.1" start -w
    if ($LASTEXITCODE -ne 0) { throw 'Could not start the local PostgreSQL server.' }
    Write-Output "FormFlow database started on port $($databaseUri.Port)."
} finally {
    Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
}
