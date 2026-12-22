$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$schema=Get-Content "$PSScriptRoot/schema.json" -Raw -Encoding UTF8 | ConvertFrom-Json
function Read-Part($path){
 $part=$zip.GetEntry($path)
 if(!$part -or $part.Length -gt 16000000){throw "Missing or oversized $path"}
 $stream=$part.Open()
 try{
  $settings=[Xml.XmlReaderSettings]::new()
  $settings.DtdProcessing='Prohibit'
  $doc=[xml]::new()
  $doc.XmlResolver=$null
  $doc.Load([Xml.XmlReader]::Create($stream,$settings))
  return $doc
 }finally{$stream.Dispose()}
}
function Read-CellText($node){
 return ($node.SelectNodes(".//*[local-name()='t']")|ForEach-Object {$_.InnerText}) -join ''
}
$out=@{}
foreach($book in $schema.PSObject.Properties){
 $name=$book.Name
 $zip=[IO.Compression.ZipFile]::OpenRead((Join-Path $PSScriptRoot "../data/$name.xlsx"))
 try{
  $strings=@()
  if($zip.GetEntry('xl/sharedStrings.xml')){
   $strings=@((Read-Part 'xl/sharedStrings.xml').DocumentElement.ChildNodes|ForEach-Object {Read-CellText $_})
  }
  $relations=@{}
  foreach($rel in (Read-Part 'xl/_rels/workbook.xml.rels').DocumentElement.ChildNodes){
   $relations[$rel.Id]=[uri]::new([uri]'https://local.invalid/xl/',$rel.Target).AbsolutePath.TrimStart('/')
  }
  $wb=Read-Part 'xl/workbook.xml'
  foreach($entry in $book.Value.PSObject.Properties){
   $tab=$entry.Name
   $sheet=$wb.SelectSingleNode("//*[local-name()='sheet' and @name='$tab']")
   if(!$sheet){throw "Missing tab $tab"}
   $id=$sheet.GetAttribute('id','http://schemas.openxmlformats.org/officeDocument/2006/relationships')
   $doc=Read-Part $relations[$id]
   $rows=[Collections.Generic.List[object]]::new()
   foreach($row in $doc.SelectNodes("//*[local-name()='sheetData']/*[local-name()='row']")){
    if([int]$row.r -lt 2){continue}
    # Ignore only the summary, never a formula in a playable species row.
    if($tab -eq 'Spawn'){
     $first=$row.SelectSingleNode("*[local-name()='c'][1]")
     $label=if($first.t -eq 's'){$strings[[int]$first.v]}else{Read-CellText $first}
     if($label -eq 'TOTAL'){continue}
    }
    $values=@{}
    foreach($cell in $row.SelectNodes("*[local-name()='c']")){
     $ref=$cell.r
     if($cell.SelectSingleNode("*[local-name()='f']")){throw "$tab $ref needs a value instead of a formula"}
     $val=$cell.SelectSingleNode("*[local-name()='v']").InnerText
     if($cell.t -eq 's'){$val=$strings[[int]$val]}
     if($cell.t -eq 'inlineStr'){$val=Read-CellText $cell}
     if($cell.t -eq 'e'){throw "$tab $ref has an Excel error"}
     if(([string]$val).Trim()){$values[($ref -replace '[0-9]','')]=([string]$val).Trim()}
    }
    if($values.Count){$rows.Add(@{row=[int]$row.r;cells=$values})}
   }
   $out[$tab]=$rows
  }
 }catch{throw "$name.xlsx - $_"}finally{$zip.Dispose()}
}
ConvertTo-Json -InputObject $out -Depth 8 -Compress