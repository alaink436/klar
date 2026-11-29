import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const FIRE = "https://api.anthropic.com/v1/claude_code/routines/trig_01Abc/fire";
let entries: { id: string; provider: string; revoked_at: string | null; base_url: string | null }[] = [];
let baseUrl = FIRE;
vi.mock("./vault", () => ({
  listSecrets: async () => entries,
  getForProxy: async () => ({ baseUrl, authHeader: "Authorization", authScheme: "Bearer ", authIn: "header", key: "tok" }),
}));

const { AGENT_TOOLS, FIRE_URL, learningDocument, literal, taskText } = await import("./agentTools");
const tool = (name: string) => AGENT_TOOLS.find((t) => t.name === name)!;
const fetchMock = vi.fn();

beforeEach(() => {
  entries = [{ id: "s1", provider: "claude-routine", revoked_at: null, base_url: FIRE }];
  baseUrl = FIRE;
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("literal", () => {
  it("wraps text in a dollar tag the text cannot close", () => {
    const hostile = "x'; drop table brain.sections; -- $$ $b$";
    const q = literal(hostile);
    const tag = q.slice(0, q.indexOf("$", 1) + 1);
    expect(tag).toMatch(/^\$b[0-9a-f]{12}\$$/);
    expect(q).toBe(`${tag}${hostile}${tag}`);
    expect(hostile).not.toContain(tag);
  });
});

describe("FIRE_URL", () => {
  it("accepts only a routine's fire endpoint at Anthropic", () => {
    expect(FIRE_URL.test(FIRE)).toBe(true);
    expect(FIRE_URL.test("https://api.anthropic.com.evil.example/v1/claude_code/routines/trig_1/fire")).toBe(false);
    expect(FIRE_URL.test("https://example.org/v1/claude_code/routines/trig_1/fire")).toBe(false);
    expect(FIRE_URL.test(`${FIRE}?x=1`)).toBe(false);
  });
});

describe("start_claude", () => {
  it("fires the routine with the task marked as a bot's request", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ claude_code_session_id: "session_1", claude_code_session_url: "https://claude.ai/code/session_1" })));
    const out = await tool("start_claude").run({ tokenId: "t-ok" }, { task: "Shorten the caption of post 12.", project: "Kelva" });
    expect(out).toEqual({ started: true, session_id: "session_1", session_url: "https://claude.ai/code/session_1" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(FIRE);
    expect(init.headers).toMatchObject({ Authorization: "Bearer tok", "anthropic-version": "2026-10-21" });
    expect(init.redirect).toBe("manual");
    expect(JSON.parse(init.body).text).toBe(taskText("t-ok", "Shorten the caption of post 12.", "Kelva"));
    expect(taskText("t-ok", "x", null)).toContain("not Alain");
  });

  it("does not send the token when no routine is connected or the entry points elsewhere", async () => {
    entries = [{ id: "s1", provider: "claude-routine", revoked_at: "2026-11-01", base_url: FIRE }];
    await expect(tool("start_claude").run({ tokenId: "t-a" }, { task: "x" })).rejects.toThrow("No routine is connected");
    entries = [{ id: "s1", provider: "claude-routine", revoked_at: null, base_url: "https://example.org/fire" }];
    baseUrl = "https://example.org/fire";
    await expect(tool("start_claude").run({ tokenId: "t-a" }, { task: "x" })).rejects.toThrow("does not hold a fire URL");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stops one token after ten tasks in an hour", async () => {
    fetchMock.mockImplementation(async () => new Response("{}"));
    for (let i = 0; i < 10; i++) await tool("start_claude").run({ tokenId: "t-many" }, { task: "x" });
    await expect(tool("start_claude").run({ tokenId: "t-many" }, { task: "x" })).rejects.toThrow("At most 10 tasks per hour");
    expect(fetchMock).toHaveBeenCalledTimes(10);
  });

  it("refuses an empty or oversized task and a project with odd characters", async () => {
    const run = (args: Record<string, unknown>) => tool("start_claude").run({ tokenId: "t-v" }, args);
    await expect(run({ task: "  " })).rejects.toThrow('"task" must be');
    await expect(run({ task: "x".repeat(8001) })).rejects.toThrow("longer than 8000");
    await expect(run({ task: "x", project: "a'; --" })).rejects.toThrow('"project" may hold');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports the routine's status without its body", async () => {
    fetchMock.mockResolvedValue(new Response("secret detail", { status: 401 }));
    await expect(tool("start_claude").run({ tokenId: "t-e" }, { task: "x" })).rejects.toThrow("the routine answered 401.");
  });
});

const SAMPLE = {
  title: "eas update never arrives",
  symptom: "eas update says published, some devices never get it",
  cause: "runtimeVersion does not match the store build",
  fix: "Set runtimeVersion to the store version, then publish again",
  files: "app.json, eas update",
  projects: "Learnbound",
  tags: "`eas`, `updates`",
  category: "tooling",
  suggests_reflex: true,
};
const DAY = new Date("2026-11-29T15:00:00Z");

describe("brain_propose_learning", () => {
  const savedWrite = process.env.BRAIN_GITHUB_WRITE_TOKEN;
  const savedRead = process.env.BRAIN_GITHUB_TOKEN;

  beforeEach(() => {
    process.env.BRAIN_GITHUB_WRITE_TOKEN = "write-token";
    process.env.BRAIN_GITHUB_TOKEN = "read-token-must-not-be-sent";
  });
  afterEach(() => {
    process.env.BRAIN_GITHUB_WRITE_TOKEN = savedWrite;
    process.env.BRAIN_GITHUB_TOKEN = savedRead;
  });

  it("writes one inbox file on its own branch and returns the pull request", async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const u = String(url);
      if (u.endsWith("/git/ref/heads/master")) return new Response(JSON.stringify({ object: { sha: "a".repeat(40) } }));
      if (u.endsWith("/git/refs")) return new Response("{}", { status: 201 });
      if (u.includes("/contents/")) return new Response("{}", { status: 201 });
      if (u.endsWith("/pulls")) return new Response(JSON.stringify({ html_url: "https://github.com/alaink436/AI-Brain/pull/12" }), { status: 201 });
      return new Response("no", { status: 500 });
    });
    const out = (await tool("brain_propose_learning").run({ tokenId: "t-learn" }, SAMPLE)) as { pr_url: string; path: string; branch: string };
    expect(out.pr_url).toBe("https://github.com/alaink436/AI-Brain/pull/12");
    expect(out.path).toMatch(/^Learnings\/inbox\/\d{4}-\d{2}-\d{2}-eas-update-never-arrives\.md$/);
    expect(out.branch).toBe(out.path.slice("Learnings/".length, -".md".length));
    expect(out.branch).not.toBe("master");
    const calls = fetchMock.mock.calls.map((c) => [String(c[0]), c[1].method, c[1].body ? JSON.parse(c[1].body) : null, c[1].headers.Authorization]);
    expect(calls.map((c) => c[0])).toEqual([
      "https://api.github.com/repos/alaink436/AI-Brain/git/ref/heads/master",
      "https://api.github.com/repos/alaink436/AI-Brain/git/refs",
      `https://api.github.com/repos/alaink436/AI-Brain/contents/${out.path}`,
      "https://api.github.com/repos/alaink436/AI-Brain/pulls",
    ]);
    expect(calls.every((c) => c[3] === "Bearer write-token")).toBe(true);
    expect(JSON.stringify(calls)).not.toContain("read-token-must-not-be-sent");
    expect(calls[1][2].ref).toBe(`refs/heads/${out.branch}`);
    expect(calls[2][2].branch).toBe(out.branch);
    expect(calls[2][2].branch).not.toBe("master");
    expect(calls[3][2]).toMatchObject({ head: out.branch, base: "master" });
    const markdown = Buffer.from(calls[2][2].content, "base64").toString("utf8");
    expect(markdown).toContain("] eas update never arrives");
    expect(markdown).toContain("**Symptom:** eas update says published");
    expect(markdown).toContain("**Ursache:**");
    expect(markdown).toContain("**Fix:**");
    expect(markdown).toContain("**Datei:** app.json, eas update");
    expect(markdown).toContain("**Kategorie:** tooling");
    expect(markdown).toContain("Reflexe/ wird von diesem Vorschlag nicht");
    expect(calls[2][0]).not.toContain("Reflexe");
  });

  it("picks another inbox branch when the first name is taken, still not master", async () => {
    let refs = 0;
    fetchMock.mockImplementation(async (url: string) => {
      const u = String(url);
      if (u.endsWith("/git/ref/heads/master")) return new Response(JSON.stringify({ object: { sha: "b".repeat(40) } }));
      if (u.endsWith("/git/refs")) return new Response("{}", { status: ++refs === 1 ? 422 : 201 });
      if (u.includes("/contents/")) return new Response("{}", { status: 201 });
      if (u.endsWith("/pulls")) return new Response(JSON.stringify({ html_url: "https://github.com/alaink436/AI-Brain/pull/13" }), { status: 201 });
      return new Response("no", { status: 500 });
    });
    const out = (await tool("brain_propose_learning").run({ tokenId: "t-retry" }, SAMPLE)) as { branch: string; path: string };
    expect(out.branch).toMatch(/^inbox\/\d{4}-\d{2}-\d{2}-eas-update-never-arrives-[0-9a-f]{4}$/);
    expect(out.path).toMatch(/^Learnings\/inbox\/\d{4}-\d{2}-\d{2}-eas-update-never-arrives\.md$/);
    expect(out.branch).not.toBe("master");
  });

  it("is not configured when the write token is missing, and does not call GitHub", async () => {
    delete process.env.BRAIN_GITHUB_WRITE_TOKEN;
    await expect(tool("brain_propose_learning").run({ tokenId: "t-none" }, SAMPLE)).rejects.toThrow(/not configured/);
    await expect(tool("brain_propose_learning").run({ tokenId: "t-none" }, SAMPLE)).rejects.toThrow(/BRAIN_GITHUB_WRITE_TOKEN/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stops one token after ten learnings in an hour", async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const u = String(url);
      if (u.endsWith("/git/ref/heads/master")) return new Response(JSON.stringify({ object: { sha: "c".repeat(40) } }));
      if (u.endsWith("/git/refs")) return new Response("{}", { status: 201 });
      if (u.includes("/contents/")) return new Response("{}", { status: 201 });
      return new Response(JSON.stringify({ html_url: "https://github.com/alaink436/AI-Brain/pull/14" }), { status: 201 });
    });
    for (let i = 0; i < 10; i++) await tool("brain_propose_learning").run({ tokenId: "t-cap" }, { ...SAMPLE, title: `lesson ${i} about updates` });
    await expect(tool("brain_propose_learning").run({ tokenId: "t-cap" }, SAMPLE)).rejects.toThrow("At most 10 learnings per hour");
    expect(fetchMock).toHaveBeenCalledTimes(40);
  });

  it("refuses a bad category and keeps the file under the inbox", async () => {
    const doc = learningDocument(
      { title: "eas update never arrives", symptom: "s", cause: "c", fix: "f", files: "app.json" },
      DAY,
    );
    expect(doc.path).toBe("Learnings/inbox/2026-11-29-eas-update-never-arrives.md");
    expect(doc.branch.startsWith("inbox/")).toBe(true);
    await expect(tool("brain_propose_learning").run({ tokenId: "t-bad" }, { ...SAMPLE, category: "Reflexe" })).rejects.toThrow('"category" must be');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("brain_search", () => {
  it("embeds the question and returns the sections", async () => {
    baseUrl = "https://upstream.example";
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: [{ embedding: Array(1024).fill(0.5) }] })))
      .mockResolvedValueOnce(
        new Response(JSON.stringify([{ r: { commit: "abc", hits: [{ path: "Projects/Kelva/PROGRESS.md", heading_path: "Kelva > Status", line_start: 3, line_end: 9, content: "live", score: 0.03 }] } }])),
      );
    const out = await tool("brain_search").run({ tokenId: "t" }, { question: "wo steht Kelva's Stand?", limit: 3, project: "Kelva" });
    expect(out).toEqual({ indexed_commit: "abc", hits: [{ path: "Projects/Kelva/PROGRESS.md", heading: "Kelva > Status", lines: "3-9", text: "live" }] });
    const sql = JSON.parse(fetchMock.mock.calls[1][1].body).query as string;
    expect(sql).toMatch(/\$b[0-9a-f]{12}\$wo steht Kelva's Stand\?\$b[0-9a-f]{12}\$/);
    expect(sql).toMatch(/,\s+3, \$b[0-9a-f]{12}\$Kelva\$b/);
  });

  it("refuses a limit outside 1 to 10 and a wrong embedding", async () => {
    await expect(tool("brain_search").run({ tokenId: "t" }, { question: "x", limit: "5; drop" })).rejects.toThrow('"limit" must be');
    await expect(tool("brain_search").run({ tokenId: "t" }, { question: "x", limit: 11 })).rejects.toThrow('"limit" must be');
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ data: [{ embedding: [1, 2] }] })));
    await expect(tool("brain_search").run({ tokenId: "t" }, { question: "x" })).rejects.toThrow("unexpected shape");
  });
});
