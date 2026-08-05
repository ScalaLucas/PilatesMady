# Arranca el MySQL local de desarrollo de Mady Pilates (no instalado como
# servicio de Windows: se ejecuta como proceso normal mientras estés
# trabajando en el proyecto).

$mysqld = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe"
$dataDir = "C:\Users\marcelo\AppData\Local\MadyPilatesMySQL\data"

$running = Get-CimInstance Win32_Process -Filter "Name='mysqld.exe'" |
  Where-Object { $_.CommandLine -like "*MadyPilatesMySQL*" }

if ($running) {
  Write-Host "MySQL ya está corriendo (PID $($running.ProcessId | Select-Object -First 1))."
  exit 0
}

Start-Process -FilePath $mysqld -ArgumentList "--datadir=$dataDir", "--port=3306", "--socket=mysql.sock" -WindowStyle Hidden
Start-Sleep -Seconds 3

$listening = Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue
if ($listening) {
  Write-Host "MySQL arrancó correctamente en el puerto 3306."
} else {
  Write-Host "MySQL no llegó a levantar. Revisá el log en $dataDir\*.err"
  exit 1
}
