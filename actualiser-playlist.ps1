$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$tracks = @(Get-ChildItem -LiteralPath 'assets/music' -Filter '*.mp3' -File | Sort-Object @{Expression={if ($_.BaseName -ieq "Color Your Night") {0} else {1}}}, Name | ForEach-Object {
  @{title=$_.BaseName; artist=''; src=('assets/music/' + [uri]::EscapeDataString($_.Name))}
})
$json = ConvertTo-Json -InputObject $tracks -Depth 4
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'playlist.js'), "// Playlist generee depuis assets/music/`nwindow.SP4WN_PLAYLIST = $json;`n", (New-Object System.Text.UTF8Encoding($false)))
Write-Host "$($tracks.Count) titre(s) dans playlist.js."
