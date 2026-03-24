$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

function Remove-PathIfExists([string]$Path) {
  if (Test-Path $Path) {
    Remove-Item $Path -Force
  }
}

function Save-TagumIcon([string]$Path, [bool]$TransparentBackground) {
  $size = 1024
  $bg = [System.Drawing.ColorTranslator]::FromHtml('#1085A2')
  $white = [System.Drawing.Color]::White
  $transparent = [System.Drawing.Color]::FromArgb(0, 0, 0, 0)

  $bitmap = New-Object System.Drawing.Bitmap $size, $size
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

  if ($TransparentBackground) {
    $graphics.Clear($transparent)
  } else {
    $graphics.Clear($bg)
  }

  $arcPen1 = New-Object System.Drawing.Pen($white, 72)
  $arcPen1.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $arcPen1.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $arcPen1.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $graphics.DrawArc($arcPen1, 175, 215, 674, 300, 200, 140)

  $arcPen2 = New-Object System.Drawing.Pen($white, 60)
  $arcPen2.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $arcPen2.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $arcPen2.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $graphics.DrawArc($arcPen2, 282, 408, 460, 236, 200, 140)

  $fillBrush = New-Object System.Drawing.SolidBrush($white)
  $cutBrush = New-Object System.Drawing.SolidBrush($bg)
  $clearBrush = New-Object System.Drawing.SolidBrush($transparent)

  $outerPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $outerPath.StartFigure()
  $outerPath.AddBezier(512, 592, 404, 592, 352, 706, 512, 853)
  $outerPath.AddBezier(512, 853, 672, 706, 620, 592, 512, 592)
  $outerPath.CloseFigure()
  $graphics.FillPath($fillBrush, $outerPath)

  if ($TransparentBackground) {
    $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
  }

  $innerPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $innerPath.StartFigure()
  $innerPath.AddBezier(512, 626, 448, 626, 412, 700, 512, 795)
  $innerPath.AddBezier(512, 795, 612, 700, 576, 626, 512, 626)
  $innerPath.CloseFigure()
  $graphics.FillPath($(if ($TransparentBackground) { $clearBrush } else { $cutBrush }), $innerPath)

  $graphics.FillEllipse($fillBrush, 440, 615, 144, 144)
  $graphics.FillEllipse($(if ($TransparentBackground) { $clearBrush } else { $cutBrush }), 472, 647, 80, 80)
  $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver

  $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)

  $outerPath.Dispose()
  $innerPath.Dispose()
  $fillBrush.Dispose()
  $cutBrush.Dispose()
  $clearBrush.Dispose()
  $arcPen1.Dispose()
  $arcPen2.Dispose()
  $graphics.Dispose()
  $bitmap.Dispose()
}

Remove-PathIfExists 'assets/images/test-draw.png'
Save-TagumIcon 'assets/images/tagum-app-icon.png' $false
Save-TagumIcon 'assets/images/tagum-app-icon-foreground.png' $true

Get-ChildItem 'assets/images/tagum-app-icon.png', 'assets/images/tagum-app-icon-foreground.png' |
  Select-Object Name, Length
