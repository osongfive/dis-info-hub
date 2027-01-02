export const DOCUMENT_CATEGORIES = [
  "Handbook",
  "Policies",
  "Academics",
  "Events",
  "Clubs",
  "Announcements",
] as const;

// Titles are file names. Show them without the extension, and with the slash
// that macOS stores as a colon.
export function documentName(title: string) {
  return title.replace(/\.(pdf|txt)$/i, "").replace(/(\p{L}):(\p{L})/gu, "$1/$2");
}
