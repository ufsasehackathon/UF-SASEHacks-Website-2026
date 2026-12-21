import Papa from "papaparse";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  order: number;
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Parses the FAQ sheet's CSV export. Columns are found by header name ("Question(s)", "Answer";
 * others such as "Category" are ignored). Each row with a question starts an item. A row with
 * only an answer continues the previous item's answer, and an answer with more than one row is
 * shown as a "• " list. A blank row ends the current item, rows without an answer are skipped,
 * and a row whose question is "Hidden" stops parsing so drafts can sit below it.
 * Answers may contain [text](url) links.
 */
export function parseFaqCsv(csv: string): FaqItem[] {
  const rows = Papa.parse<string[]>(csv.trim(), { skipEmptyLines: false }).data;
  if (rows.length < 2) return [];

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const find = (re: RegExp, fallback: number) => {
    const i = header.findIndex((h) => re.test(h));
    return i === -1 ? fallback : i;
  };
  const qCol = find(/^questions?$/, 0);
  const aCol = find(/^answers?$/, 1);

  const parsed: { question: string; answer: string[] }[] = [];
  let current: { question: string; answer: string[] } | null = null;

  for (const row of rows.slice(1)) {
    const question = (row[qCol] ?? "").trim();
    const answer = (row[aCol] ?? "").trim();

    if (/^hidden$/i.test(question)) break;

    if (question) {
      current = { question, answer: answer ? [answer] : [] };
      parsed.push(current);
    } else if (answer && current) {
      current.answer.push(answer);
    } else if (!answer) {
      current = null; // blank row: section break
    }
  }

  const seen = new Map<string, number>();
  return parsed
    .filter((item) => item.answer.length > 0)
    .map((item, index) => {
      const slug = slugify(item.question) || "faq";
      const count = seen.get(slug) ?? 0;
      seen.set(slug, count + 1);
      const answer = item.answer.length > 1 ? item.answer.map((line) => `• ${line}`).join("\n") : item.answer[0];
      return { id: count ? `${slug}-${count}` : slug, question: item.question, answer, order: index };
    });
}

/** The FAQ from the Google Sheet in GOOGLE_FAQ_SHEET_ID (first tab), or [] on any problem. */
export async function fetchFaq(): Promise<FaqItem[]> {
  try {
    const sheetId = process.env.GOOGLE_FAQ_SHEET_ID;
    if (!sheetId) {
      console.warn("GOOGLE_FAQ_SHEET_ID not set, returning empty FAQ");
      return [];
    }

    const res = await fetch(`https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`, {
      next: { revalidate: 600 },
    });

    // A private sheet redirects to a Google sign-in page (HTML) instead of failing.
    const contentType = res.headers.get("content-type") ?? "";
    if (!res.ok || contentType.includes("text/html")) {
      console.error(
        `Error fetching FAQ from Google Sheets (status ${res.status}). Is the sheet shared as "Anyone with the link can view"?`,
      );
      return [];
    }

    return parseFaqCsv(await res.text());
  } catch (error) {
    console.error("Error fetching FAQ from Google Sheets:", error);
    return [];
  }
}
