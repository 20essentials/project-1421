param(
  [string]$TitleB64 = "",
  [string]$SubB64 = "",
  [string]$BodyB64 = "",
  [string]$Sound = "default"
)

$ErrorActionPreference = "Stop"

function ConvertFrom-B64Text([string]$value) {
  if ([string]::IsNullOrEmpty($value)) { return "" }
  try {
    return [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($value))
  } catch {
    return ""
  }
}

[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom, ContentType = WindowsRuntime] | Out-Null

$title = ConvertFrom-B64Text $TitleB64
$sub = ConvertFrom-B64Text $SubB64
$body = ConvertFrom-B64Text $BodyB64

$doc = New-Object Windows.Data.Xml.Dom.XmlDocument
$doc.LoadXml("<toast><visual><binding template=`"ToastGeneric`"><text/></binding></visual><audio src=`"ms-winsoundevent:Notification.Default`"/></toast>")

$binding = $doc.SelectSingleNode("//binding")
$skeleton = $binding.GetElementsByTagName("text")
for ($i = $skeleton.Length - 1; $i -ge 0; $i--) {
  $binding.RemoveChild($skeleton.Item($i)) | Out-Null
}

$lines = @($title, $sub, $body) | Where-Object { $_ -and $_.Trim().Length -gt 0 }
if ($lines.Count -eq 0) { $lines = @("OpenCode") }

foreach ($line in $lines) {
  $node = $doc.CreateElement("text")
  $node.InnerText = $line
  $binding.AppendChild($node) | Out-Null
}

if ($Sound -eq "silent") {
  $audio = $doc.SelectSingleNode("//audio")
  if ($audio) { $audio.ParentNode.RemoveChild($audio) | Out-Null }
}

$appId = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
$notifier = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId)
$toast = [Windows.UI.Notifications.ToastNotification]::new($doc)
$notifier.Show($toast)
