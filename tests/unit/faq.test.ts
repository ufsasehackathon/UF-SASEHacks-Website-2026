import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchFaq, parseFaqCsv } from "@/lib/faq";

describe("parseFaqCsv", () => {
  it("reads question/answer rows, continuation rows as a list, and stops at Hidden", () => {
    const csv = [
      "Questions,Answer,Category ",
      'What is SASEHacks?,"A 36-hour hackathon, hosted by SASE.",General',
      "Who can participate?,Any college student.,",
      ",,",
      "What should I bring?,A student ID,Logistics & Day-of",
      ",Your laptop and charger,",
      ',"Optional: a water bottle",',
      "Where is it?,At [Harrell](https://example.com).,",
      "Hidden,,",
      "Draft question?,Not ready,",
    ].join("\n");

    expect(parseFaqCsv(csv)).toEqual([
      { id: "what-is-sasehacks", question: "What is SASEHacks?", answer: "A 36-hour hackathon, hosted by SASE.", order: 0 },
      { id: "who-can-participate", question: "Who can participate?", answer: "Any college student.", order: 1 },
      {
        id: "what-should-i-bring",
        question: "What should I bring?",
        answer: "• A student ID\n• Your laptop and charger\n• Optional: a water bottle",
        order: 2,
      },
      { id: "where-is-it", question: "Where is it?", answer: "At [Harrell](https://example.com).", order: 3 },
    ]);
  });

  it("keeps line breaks inside a cell", () => {
    const csv = 'Questions,Answer\nWhen?,"Saturday.\nAll day."';
    expect(parseFaqCsv(csv)[0].answer).toBe("Saturday.\nAll day.");
  });

  it("finds the columns by header name, in any order", () => {
    const csv = "Category,Answer,Question\nGeneral,Yes,Is it free?";
    expect(parseFaqCsv(csv)).toEqual([{ id: "is-it-free", question: "Is it free?", answer: "Yes", order: 0 }]);
  });

  it("skips questions without an answer and answers after a blank row", () => {
    const csv = "Questions,Answer\nNo answer yet?,\n,,\n,Orphan answer\nAnswered?,Yes";
    expect(parseFaqCsv(csv).map((i) => i.question)).toEqual(["Answered?"]);
  });

  it("returns [] for empty or header-only input", () => {
    expect(parseFaqCsv("")).toEqual([]);
    expect(parseFaqCsv("Questions,Answer,Category\n")).toEqual([]);
  });

  it("makes ids unique and falls back to 'faq' for questions without letters", () => {
    const csv = "Questions,Answer\nSame?,a\nSame?,b\n???,c";
    expect(parseFaqCsv(csv).map((i) => i.id)).toEqual(["same", "same-1", "faq"]);
  });
});

describe("fetchFaq", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns [] without calling fetch when GOOGLE_FAQ_SHEET_ID is unset", async () => {
    vi.stubEnv("GOOGLE_FAQ_SHEET_ID", "");
    expect(await fetchFaq()).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fetches the sheet's CSV export and parses it", async () => {
    vi.stubEnv("GOOGLE_FAQ_SHEET_ID", "sheet123");
    fetchMock.mockResolvedValue(new Response("Questions,Answer\nHi?,Hello", { headers: { "content-type": "text/csv" } }));

    const items = await fetchFaq();
    expect(fetchMock.mock.calls[0][0]).toBe("https://docs.google.com/spreadsheets/d/sheet123/export?format=csv");
    expect(items).toEqual([{ id: "hi", question: "Hi?", answer: "Hello", order: 0 }]);
  });

  it("returns [] for a private sheet (HTML sign-in page)", async () => {
    vi.stubEnv("GOOGLE_FAQ_SHEET_ID", "sheet123");
    fetchMock.mockResolvedValue(new Response("<html>Sign in</html>", { headers: { "content-type": "text/html; charset=utf-8" } }));
    expect(await fetchFaq()).toEqual([]);
  });

  it("returns [] on an HTTP error", async () => {
    vi.stubEnv("GOOGLE_FAQ_SHEET_ID", "sheet123");
    fetchMock.mockResolvedValue(new Response("nope", { status: 404 }));
    expect(await fetchFaq()).toEqual([]);
  });

  it("returns [] when fetch throws", async () => {
    vi.stubEnv("GOOGLE_FAQ_SHEET_ID", "sheet123");
    fetchMock.mockRejectedValue(new Error("network down"));
    expect(await fetchFaq()).toEqual([]);
  });
});
