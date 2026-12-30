/** Set by the rehearsal desk while a recording is running or not yet stored. */
export const rehearsalGuard = { busy: false };

export function confirmLeaveRehearsal() {
  if (!rehearsalGuard.busy) return true;
  if (!window.confirm('Kaydedilmemiş prova var. Çıkarsanız kaybolur. Yine de çıkılsın mı?')) return false;
  rehearsalGuard.busy = false;
  return true;
}
