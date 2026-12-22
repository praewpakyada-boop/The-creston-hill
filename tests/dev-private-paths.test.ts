import assert from "node:assert/strict";
import test from "node:test";
import { LOCAL_PRIVATE_PATHS, isPrivateDevPath } from "../scripts/dev-private-paths.ts";

test("dev server refuses local CMS storage and secrets", () => {
  for (const url of [
    "/.data/media-cms/state.json",
    "/@fs/home/me/site/.data/media-cms/state.json",
    "/%2Edata/media-cms/state.json",
    "/%252Edata%252Fmedia-cms%252Fstate.json",
    "/src/..%2F.data/x",
    "/.env",
    "/.env.local?import",
    "/.git/config",
    "/.vercel/project.json",
    "/%E0%A4%A",
  ]) {
    assert.equal(isPrivateDevPath(url), true, url);
  }
});

test("dev server still serves normal app paths", () => {
  for (const url of ["/", "/src/main.tsx", "/src/assets/images/a.jpg?v=1", "/@vite/client", "/api/media/state", "/datasheet"]) {
    assert.equal(isPrivateDevPath(url), false, url);
  }
});

test("Vite fs.deny covers local CMS storage", () => {
  assert.ok(LOCAL_PRIVATE_PATHS.includes("**/.data/**"));
  assert.ok(LOCAL_PRIVATE_PATHS.includes(".env"));
});
