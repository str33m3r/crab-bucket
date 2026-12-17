$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
if(Test-Path .git){throw 'This folder already has Git history.'}
function Invoke-ProjectGit {
  & git @args
  if($LASTEXITCODE -ne 0){throw 'Git command failed'}
}
Get-Command git -ErrorAction Stop | Out-Null
Invoke-ProjectGit init -b main
Invoke-ProjectGit add -- archive/Crab-Bucket-v0.3.1.html
Invoke-ProjectGit -c user.name='Crab Bucket' -c user.email='project@localhost' commit -m 'Preserve v0.3.1 playable baseline'
Invoke-ProjectGit tag v0.3.1
Invoke-ProjectGit add -- Preview.cmd data generated src docs tools tests references VERSION README.md CHANGELOG.md dist .gitattributes .gitignore
Invoke-ProjectGit -c user.name='Crab Bucket' -c user.email='project@localhost' commit -m 'Rename Crab Bucket and organize v0.16.0 source'
Invoke-ProjectGit tag v0.16.0
Invoke-ProjectGit status --short

