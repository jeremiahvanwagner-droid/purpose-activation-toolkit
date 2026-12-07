// Book-name → OSIS code map used by the scripture resolver and the build.
export const BOOKS = {
  Genesis: "Gen", Exodus: "Exod", Leviticus: "Lev", Numbers: "Num", Deuteronomy: "Deut",
  Joshua: "Josh", Judges: "Judg", Ruth: "Ruth", "1 Samuel": "1Sam", "2 Samuel": "2Sam",
  "1 Kings": "1Kgs", "2 Kings": "2Kgs", "1 Chronicles": "1Chr", "2 Chronicles": "2Chr",
  Ezra: "Ezra", Nehemiah: "Neh", Esther: "Esth", Job: "Job", Psalm: "Ps", Psalms: "Ps",
  Proverbs: "Prov", Ecclesiastes: "Eccl", "Song of Solomon": "Song", Isaiah: "Isa",
  Jeremiah: "Jer", Lamentations: "Lam", Ezekiel: "Ezek", Daniel: "Dan", Hosea: "Hos",
  Joel: "Joel", Amos: "Amos", Obadiah: "Obad", Jonah: "Jonah", Micah: "Mic", Nahum: "Nah",
  Habakkuk: "Hab", Zephaniah: "Zeph", Haggai: "Hag", Zechariah: "Zech", Malachi: "Mal",
  Matthew: "Matt", Mark: "Mark", Luke: "Luke", John: "John", Acts: "Acts", Romans: "Rom",
  "1 Corinthians": "1Cor", "2 Corinthians": "2Cor", Galatians: "Gal", Ephesians: "Eph",
  Philippians: "Phil", Colossians: "Col", "1 Thessalonians": "1Thess", "2 Thessalonians": "2Thess",
  "1 Timothy": "1Tim", "2 Timothy": "2Tim", Titus: "Titus", Philemon: "Phlm", Hebrews: "Heb",
  James: "Jas", "1 Peter": "1Pet", "2 Peter": "2Pet", "1 John": "1John", "2 John": "2John",
  "3 John": "3John", Jude: "Jude", Revelation: "Rev",
};

export function osis(name) {
  const key = Object.keys(BOOKS).find((k) => k.toLowerCase() === name.trim().toLowerCase());
  if (!key) throw new Error(`Unknown book name in scripture token: "${name}"`);
  return BOOKS[key];
}

/** Parse "Ephesians 2:10" / "Romans 12:1-2" / "Proverbs 16:9". Same-chapter ranges only. */
export function parseRef(ref) {
  const m = ref.trim().match(/^((?:[1-3] )?[A-Za-z ]+?)\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?$/);
  if (!m) throw new Error(`Cannot parse scripture reference: "${ref}"`);
  const [, book, ch, v1, v2] = m;
  return { book: book.trim(), osis: osis(book), chapter: +ch, from: +v1, to: v2 ? +v2 : +v1 };
}

export const VERSION = "web";
export const VERSION_LABEL = "WEB";
export const TOKEN_RE = /\{\{\s*scr\s*:\s*([^}]+?)\s*\}\}/g;
