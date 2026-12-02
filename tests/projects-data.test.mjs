import test from "node:test";
import assert from "node:assert/strict";
import { getImageURL, getVideoEmbed, normalizeProjects } from "../projects-data.js";

const project = (id, date, extra = {}) => ({ id, date, title: "Project", published: true, ...extra });

test("only valid, published entries appear, newest first; media order is retained", () => {
  const media = [{ _block: "video", url: "https://vimeo.com/123456789" }, { _block: "image", image: "/media/projects/a.jpg" }];
  const result = normalizeProjects({ projects: [
    project("old", "2025-01-01"),
    project("draft", "2026-12-01", { published: false }),
    project("new", "2026-02-28", { media }),
    project("bad-date", "2026-02-30"),
    project("empty-title", "2026-01-01", { title: " " }),
    project("new", "2026-02-28"),
    null,
  ] });
  assert.deepEqual(result.map(({ id }) => id), ["new", "old"]);
  assert.deepEqual(result[0].media, media);
  assert.deepEqual(result[1].media, []);
  assert.throws(() => normalizeProjects({ projects: null }));
});

test("YouTube share, watch, shorts and embed URLs use the privacy-enhanced player", () => {
  for (const url of [
    "https://youtu.be/aqz-KE-bpKQ?si=example",
    "https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=30",
    "https://youtube.com/shorts/aqz-KE-bpKQ",
    "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ",
  ]) {
    assert.equal(getVideoEmbed(url).src, "https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ");
  }
});

test("Vimeo unlisted hashes survive both share and player URL conversion", () => {
  const shared = getVideoEmbed("https://vimeo.com/123456789/abc123def0");
  const embedded = getVideoEmbed("https://player.vimeo.com/video/123456789?h=abc123def0");
  assert.deepEqual(shared, embedded);
  assert.equal(new URL(shared.src).searchParams.get("h"), "abc123def0");
  assert.equal(getVideoEmbed("https://vimeo.com/123456789").provider, "Vimeo");
});

test("untrusted embed hosts, scripts and malformed IDs are rejected", () => {
  for (const url of [
    "javascript:alert(1)", "data:text/html,test", "https://youtube.com.evil.test/watch?v=aqz-KE-bpKQ",
    "https://youtube.com@evil.test/watch?v=aqz-KE-bpKQ", "http://youtu.be/aqz-KE-bpKQ",
    "https://youtu.be/not-valid", "https://vimeo.com/not-a-video", "https://evil.test/video/123456789",
  ]) assert.equal(getVideoEmbed(url), null, url);
});

test("CMS media paths work with custom domains and GitHub project subpaths", () => {
  assert.equal(getImageURL("/media/projects/a.jpg", "https://collectiveeffort.pl/projects.html"), "https://collectiveeffort.pl/media/projects/a.jpg");
  assert.equal(getImageURL("/media/projects/a.jpg", "https://example.github.io/collectiveeffort/projects.html"), "https://example.github.io/collectiveeffort/media/projects/a.jpg");
  assert.equal(getImageURL("javascript:alert(1)", "https://example.com"), null);
  assert.equal(getImageURL("", "https://example.com"), null);
});
