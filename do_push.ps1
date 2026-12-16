$ErrorActionPreference = 'Continue'
$root = $PSScriptRoot
$git  = "C:\Program Files\Git\bin\git.exe"
$log  = Join-Path $root 'push_result.txt'
Set-Location $root

"=== Pushing to GitHub ===" | Out-File $log
"Time: $(Get-Date)"        | Out-File $log -Append

# Try push — Git Credential Manager (installed with Git) will pop a browser login
# if no stored credentials exist.
& $git push -u origin main 2>&1 | Out-File $log -Append
"Push exit code: $LASTEXITCODE" | Out-File $log -Append
'PUSH-DONE' | Out-File (Join-Path $root 'push_done.txt')
