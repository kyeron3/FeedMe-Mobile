/** What the Mac's list will call this device, unless the user types something better. */
export function deviceName(): string {
  if (/iPhone/.test(navigator.userAgent)) return 'iPhone';
  // An iPad introduces itself as a Mac, but no Mac has a touch screen.
  if (
    /iPad/.test(navigator.userAgent) ||
    (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  )
    return 'iPad';
  return 'Telefon';
}
