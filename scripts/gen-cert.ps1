# Generate a locally-trusted HTTPS certificate for the BUDI dev server.
# Requires: openssl (Git for Windows ships one). Run from repo root.
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo
New-Item -ItemType Directory -Path "certs" -Force | Out-Null

# Pick the machine's LAN IPv4 (best-effort) so phones on Wi-Fi can use the cert.
$lanIp = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike "127.*" -and $_.PrefixOrigin -ne "WellKnown" } |
  Select-Object -First 1 -ExpandProperty IPAddress)
if (-not $lanIp) { $lanIp = "192.168.1.8" }

$config = @"
[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
req_extensions = v3_req
x509_extensions = v3_req

[dn]
O = BUDI Portfolio Local Development
CN = localhost

[v3_req]
subjectAltName = @alt_names
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
basicConstraints = critical, CA:FALSE

[alt_names]
DNS.1 = localhost
DNS.2 = *.localhost
DNS.3 = budi.local
IP.1 = 127.0.0.1
IP.2 = ::1
IP.3 = $lanIp
"@
Set-Content -Path "certs\openssl.cnf" -Value $config -Encoding ASCII

$opensslCmd = Get-Command openssl -ErrorAction SilentlyContinue
$openssl = if ($opensslCmd) { $opensslCmd.Source } else { $null }
if (-not $openssl) {
  $openssl = "C:\Program Files\Git\usr\bin\openssl.exe"
  if (-not (Test-Path $openssl)) { $openssl = "C:\Users\Administrator\AppData\Local\hermes\git\usr\bin\openssl.exe" }
}
if (-not (Test-Path $openssl)) { throw "openssl not found" }

& $openssl req -x509 -nodes -days 180 -newkey rsa:2048 `
  -keyout certs\localhost.key -out certs\localhost.crt `
  -config certs\openssl.cnf -extensions v3_req

if ($LASTEXITCODE -ne 0) { throw "OpenSSL certificate generation failed." }
$owner = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value
icacls.exe "certs\localhost.key" /inheritance:r /grant:r "*${owner}:(F)" "*S-1-5-18:(F)" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Could not restrict the local TLS key." }
Import-Certificate -FilePath "certs\localhost.crt" -CertStoreLocation "Cert:\CurrentUser\Root" | Out-Null

Write-Host "Certificate ready: certs\localhost.crt / certs\localhost.key"
Write-Host "LAN IP included: $lanIp"
