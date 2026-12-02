import { normalizeProjects, getImageURL, getVideoEmbed } from "./projects-data.js";

const list = document.querySelector("#projects-list");
const status = document.querySelector("#projects-status");
const retry = document.querySelector("#projects-retry");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function renderMedia(media, title) {
  const figure = element("figure", "project-media");
  if (media._block === "image") {
    const src = getImageURL(media.image, document.baseURI);
    if (!src) return null;
    const image = element("img");
    image.alt = typeof media.alt === "string" ? media.alt : title;
    image.loading = "lazy";
    image.decoding = "async";
    image.src = src;
    image.addEventListener("error", () => {
      image.replaceWith(element("p", "projects-status", `Image unavailable: ${image.alt}`));
    }, { once: true });
    figure.append(image);
  } else if (media._block === "video") {
    const video = getVideoEmbed(media.url);
    if (!video) return null;
    const frame = element("iframe");
    frame.title = `${title} — ${media.caption || video.provider}`;
    frame.loading = "lazy";
    frame.allow = "fullscreen; picture-in-picture; encrypted-media";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = video.src;
    const link = element("a", "project-video-link", `Watch on ${video.provider}`);
    link.href = video.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    figure.append(frame, link);
  } else {
    return null;
  }
  if (typeof media.caption === "string" && media.caption.trim()) {
    figure.append(element("figcaption", "", media.caption));
  }
  return figure;
}

function renderProject(project) {
  const article = element("article", "project");
  const heading = element("h3", "project-heading");
  const button = element("button", "project-toggle");
  button.type = "button";
  button.id = `project-title-${project.id}`;
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", `project-content-${project.id}`);
  const date = element("time", "project-date", project.date.slice(2));
  date.dateTime = project.date;
  const title = element("span", "project-title", project.title);
  button.append(date, title);
  heading.append(button);
  const content = element("div", "project-content");
  content.id = `project-content-${project.id}`;
  content.hidden = true;
  content.setAttribute("role", "region");
  content.setAttribute("aria-labelledby", button.id);

  button.addEventListener("click", () => {
    const opening = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(opening));
    content.hidden = !opening;
    // Removing embeds on collapse stops playback, including third-party audio.
    content.replaceChildren();
    if (opening) {
      if (project.body) content.append(element("p", "project-copy", project.body));
      for (const media of project.media) {
        const figure = renderMedia(media, project.title);
        if (figure) content.append(figure);
      }
    }
  });
  article.append(heading, content);
  return article;
}

async function loadProjects() {
  status.hidden = false;
  status.textContent = "Loading projects…";
  retry.hidden = true;
  list.replaceChildren();
  try {
    const response = await fetch("content/projects.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Projects request failed: ${response.status}`);
    const projects = normalizeProjects(await response.json());
    list.replaceChildren(...projects.map(renderProject));
    status.hidden = projects.length > 0;
    status.textContent = projects.length ? "" : "New projects coming soon.";
  } catch (error) {
    status.textContent = "Projects could not be loaded. Please try again.";
    retry.hidden = false;
    console.error("Unable to load projects:", error);
  }
}

retry.addEventListener("click", loadProjects);
loadProjects();
