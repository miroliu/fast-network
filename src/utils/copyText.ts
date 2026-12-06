const fallbackCopy = (text: string): boolean => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false

  const legacyClipboard = (window as unknown as {
    clipboardData?: { setData?: (format: string, data: string) => boolean }
  }).clipboardData

  if (legacyClipboard?.setData) {
    try {
      return legacyClipboard.setData('Text', text)
    } catch {
      // ignore and continue to textarea fallback
    }
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.opacity = '0'
  textarea.style.pointerEvents = 'none'

  document.body.appendChild(textarea)

  const selection = document.getSelection()
  const originalRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null

  textarea.focus()
  textarea.select()
  textarea.setSelectionRange(0, textarea.value.length)

  let succeeded = false
  try {
    succeeded = document.execCommand('copy')
  } catch {
    succeeded = false
  }

  document.body.removeChild(textarea)

  if (originalRange && selection) {
    selection.removeAllRanges()
    selection.addRange(originalRange)
  }

  if (!succeeded) {
    console.error('Fallback copy failed')
  }

  return succeeded
}

export const copyText = async (text: string): Promise<boolean> => {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (err) {
      console.warn('Clipboard API write failed, trying fallback.', err)
    }
  }

  return fallbackCopy(text)
}


