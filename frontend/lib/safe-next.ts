/** Accept only paths on this site, so a crafted login link cannot send people elsewhere. */
export function safeNext(next: string) {
  return /^\/(?![/\\])[^\\\s]*$/.test(next) ? next : "/my-trips";
}
