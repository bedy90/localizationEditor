git fetch -p --prune
git branch -vv | ForEach-Object {
    if ($_ -match '\[.*gone\]') {
        $branch = $_.ToString().Trim().Split(" ")[0]
        git branch -D $branch
        Write-Host "Supprimée: $branch" -ForegroundColor Green
    }
}
