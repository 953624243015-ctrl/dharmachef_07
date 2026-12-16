$ErrorActionPreference = 'Continue'
$root = $PSScriptRoot
$git  = "C:\Program Files\Git\bin\git.exe"
$log  = Join-Path $root 'push_log.txt'
Set-Location $root

"" | Out-File $log
"=== Git Push Prep ===" | Out-File $log -Append
"Time: $(Get-Date)" | Out-File $log -Append

# Step 1: git init (must come before git config)
if (-not (Test-Path (Join-Path $root '.git'))) {
    "STEP 1: Initialising repo..." | Out-File $log -Append
    & $git init 2>&1 | Out-File $log -Append
} else {
    "STEP 1: Repo already exists." | Out-File $log -Append
}

# Step 2: Identity (local to this repo only — no global changes)
"STEP 2: Setting identity..." | Out-File $log -Append
& $git config user.email "user@dharmachef.local" 2>&1 | Out-File $log -Append
& $git config user.name  "Dharma Chef"           2>&1 | Out-File $log -Append

# Step 3: Stage all files
"STEP 3: git add ..." | Out-File $log -Append
& $git add . 2>&1 | Out-File $log -Append
"Staged files count:" | Out-File $log -Append
(& $git status --short 2>&1 | Measure-Object -Line).Lines | Out-File $log -Append

# Step 4: Commit
$shortStatus = & $git status --short 2>&1
if ($shortStatus) {
    "STEP 4: Committing..." | Out-File $log -Append
    & $git commit -m "Chef Dharma Food Delivery and Order Tracking System" 2>&1 | Out-File $log -Append
} else {
    "STEP 4: Nothing to commit." | Out-File $log -Append
}

# Step 5: Rename branch to main
"STEP 5: Setting branch to main..." | Out-File $log -Append
& $git branch -M main 2>&1 | Out-File $log -Append

# Step 6: Set remote
"STEP 6: Setting remote..." | Out-File $log -Append
$existing = & $git remote 2>&1
if ("$existing" -match "origin") {
    & $git remote remove origin 2>&1 | Out-File $log -Append
}
& $git remote add origin "https://github.com/953624243015-ctrl/dharmachef_07.git" 2>&1 | Out-File $log -Append
& $git remote -v 2>&1 | Out-File $log -Append

# Step 7: Show log
"STEP 7: Commit log:" | Out-File $log -Append
& $git log --oneline -5 2>&1 | Out-File $log -Append

"=== PREP COMPLETE ===" | Out-File $log -Append
"Now run: git push -u origin main" | Out-File $log -Append
'PREP-DONE' | Out-File (Join-Path $root 'push_prep_done.txt')
