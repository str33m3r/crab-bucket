param([switch]$Verify,[switch]$Preview)
$flags=@()
if($Verify){$flags+='--verify'}
if($Preview){$flags+='--preview'}
& node "$PSScriptRoot/build.cjs" @flags
exit $LASTEXITCODE