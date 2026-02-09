# Serve frontend static files on port 8000 using Python simple HTTP server
param(
    [int]$port = 8000
)
Push-Location ..\frontend
python -m http.server $port
Pop-Location
