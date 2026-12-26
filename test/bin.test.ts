import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
let work = "";
let bin = "";

beforeAll(() => {
  work = realpathSync(mkdtempSync(join(root, ".bin-test-")));
  execFileSync(
    process.execPath,
    [join(root, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.build.json", "--outDir", work],
    { cwd: root },
  );
  bin = join(work, "bin.js");
}, 120_000);

afterAll(() => rmSync(work, { recursive: true, force: true }));

describe("mcp-git-readonly executable", () => {
  it("prints the usage and exits with 2 on bad arguments", () => {
    const r = spawnSync(process.execPath, [bin, "--nope"], { encoding: "utf8" });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("usage: mcp-git-readonly --repo <path>");
  });

  it("serves the three tools over stdio on a real repository", async () => {
    const repo = mkdtempSync(join(tmpdir(), "mcp-git-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: repo });
    git("init", "-q");
    writeFileSync(join(repo, "a.txt"), "one\n");
    git("add", ".");
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-qm", "first");
    const client = new Client({ name: "test", version: "1.0.0" });
    try {
      await client.connect(
        new StdioClientTransport({ command: process.execPath, args: [bin, "--repo", repo] }),
      );
      const names = (await client.listTools()).tools.map((t) => t.name).sort();
      expect(names).toEqual(["git_blame", "git_diff", "git_log"]);
      const log = await client.callTool({ name: "git_log", arguments: {} });
      expect(JSON.stringify(log.content)).toContain("first");
    } finally {
      await client.close();
      rmSync(repo, { recursive: true, force: true });
    }
  }, 30_000);
});
