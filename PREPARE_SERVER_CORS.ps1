param(
  [string]$ProjectRoot = (Get-Location).Path
)

$serverFile = Join-Path $ProjectRoot "server\server.js"
if (-not (Test-Path -LiteralPath $serverFile)) {
  throw "Cannot find server\server.js under $ProjectRoot"
}

$content = Get-Content -LiteralPath $serverFile -Raw
$pattern = 'app\.use\(\s*cors\(\s*\{\s*origin:\s*["'']http://localhost:3000["''],\s*credentials:\s*true,?\s*\}\s*\),?\s*\);'

$replacement = @'
const configuredCorsOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  ...(process.env.FRONTEND_URL || "").split(","),
  ...(process.env.CLIENT_URL || "").split(","),
  ...(process.env.CORS_ORIGINS || "").split(","),
].map((value) => value.trim()).filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || configuredCorsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);
'@

if ($content -match 'configuredCorsOrigins') {
  Write-Host "CORS already appears to use configuredCorsOrigins; no change made."
  exit 0
}

$updated = [regex]::Replace($content, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $replacement }, 1)
if ($updated -eq $content) {
  throw "Could not find the exact localhost-only CORS block. No file changed. Please show server.js lines 78-100."
}

Copy-Item -LiteralPath $serverFile -Destination ($serverFile + ".before-cors.bak") -Force
Set-Content -LiteralPath $serverFile -Value $updated -Encoding utf8
Write-Host "CORS updated. Backup: server\server.js.before-cors.bak"
