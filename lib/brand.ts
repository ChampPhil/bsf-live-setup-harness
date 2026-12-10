/** The product name. Set per deployment so white-label builds can rename it. */
export function appName(): string {
  return process.env.NEXT_PUBLIC_APP_NAME || "Ledgerly";
}

/** The home page footer line: the app name and the year of `now`. */
export function footerText(name: string, now: Date): string {
  return `${name} ${now.getFullYear()}`;
}
