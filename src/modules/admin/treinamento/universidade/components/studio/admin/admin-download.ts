export function download(blob: Blob, filename: string, revokeAfterMs = 60000) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = filename
  a.hidden = true
  document.body.appendChild(a)
  a.click()
  a.remove()
  // Embedded browsers may resolve the blob after dispatching the download.
  if (revokeAfterMs > 0)
    window.setTimeout(() => URL.revokeObjectURL(url), revokeAfterMs)
  return url
}
