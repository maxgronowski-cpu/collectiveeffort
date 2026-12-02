const text = (value) => typeof value === "string" ? value.trim() : "";

export function normalizeProjects(data) {
  if (!data || !Array.isArray(data.projects)) {
    throw new Error("Expected a projects array.");
  }
  const ids = new Set();
  return data.projects.filter((project) => {
    if (!project || project.published !== true || !text(project.title)) return false;
    const date = text(project.date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T12:00:00Z`);
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return false;
    const id = text(project.id);
    if (!/^[a-zA-Z0-9_-]+$/.test(id) || ids.has(id)) return false;
    ids.add(id);
    return true;
  }).map((project) => ({
    id: text(project.id),
    title: text(project.title),
    date: text(project.date),
    body: text(project.body),
    media: Array.isArray(project.media) ? project.media.filter(Boolean) : [],
  })).sort((a, b) => b.date.localeCompare(a.date));
}

export function getImageURL(value, base) {
  try {
    // Keep CMS paths working both on a custom domain and under /repository/.
    const path = text(value).replace(/^\/media\/projects\//, "media/projects/");
    if (!path) return null;
    const url = new URL(path, base);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function getVideoEmbed(value) {
  try {
    const url = new URL(text(value));
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const host = url.hostname.replace(/^www\./, "");
    let id;
    if (host === "youtu.be") id = url.pathname.split("/")[1];
    if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
      id = url.pathname === "/watch" ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
    }
    if (id && /^[\w-]{11}$/.test(id)) {
      return { src: `https://www.youtube-nocookie.com/embed/${id}`, href: `https://www.youtube.com/watch?v=${id}`, provider: "YouTube" };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/);
      if (!match) return null;
      const hash = match[2] || url.searchParams.get("h");
      if (hash && !/^[a-zA-Z0-9]+$/.test(hash)) return null;
      const src = new URL(`https://player.vimeo.com/video/${match[1]}`);
      src.searchParams.set("dnt", "1");
      if (hash) src.searchParams.set("h", hash);
      return { src: src.href, href: `https://vimeo.com/${match[1]}${hash ? `/${hash}` : ""}`, provider: "Vimeo" };
    }
    return null;
  } catch {
    return null;
  }
}
