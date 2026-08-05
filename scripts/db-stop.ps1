# Para el MySQL local de desarrollo de Mady Pilates.

$procs = Get-CimInstance Win32_Process -Filter "Name='mysqld.exe'" |
  Where-Object { $_.CommandLine -like "*MadyPilatesMySQL*" }

if (-not $procs) {
  Write-Host "MySQL no está corriendo."
  exit 0
}

foreach ($p in $procs) {
  Stop-Process -Id $p.ProcessId -Force
}
Write-Host "MySQL detenido."
