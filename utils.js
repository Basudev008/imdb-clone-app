export const API_KEY = "604122d2";
export const API_BASE = "https://www.omdbapi.com/";

const STORAGE_FAVS = "favourites";
const STORAGE_MOVIE_ID = "movieId";

export const FALLBACK_POSTER = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <rect width="400" height="600" fill="#131722"/>
    <rect x="24" y="24" width="352" height="552" rx="14" fill="none" stroke="#2a3142" stroke-width="2" stroke-dasharray="8 8"/>
    <g fill="#4a5368" transform="translate(152 248)">
      <rect x="0" y="14" width="96" height="68" rx="8" fill="none" stroke="#4a5368" stroke-width="4"/>
      <circle cx="30" cy="36" r="8"/>
      <path d="M12 72l26-24 20 18 14-12 14 18z"/>
    </g>
    <text x="200" y="362" text-anchor="middle" fill="#6f7789" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600">No Poster Available</text>
  </svg>`
)}`;

export const ICONS = {
  starFilled: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>`,
  starOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  film: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getPosterUrl(poster) {
  if (!poster || poster === "N/A") {
    return FALLBACK_POSTER;
  }
  return poster;
}

export function hasValue(value) {
  return value !== undefined && value !== null && value !== "" && value !== "N/A";
}

export function getFavourites() {
  try {
    const raw = window.localStorage.getItem(STORAGE_FAVS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function saveFavourites(list) {
  try {
    window.localStorage.setItem(STORAGE_FAVS, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
  updateFavCountBadge();
}

export function isFavourite(id) {
  return getFavourites().includes(id);
}

export function toggleFavourite(id) {
  const list = getFavourites();
  const idx = list.indexOf(id);
  let added = false;

  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(id);
    added = true;
  }

  saveFavourites(list);
  return added;
}

export function removeFavouriteById(id) {
  const list = getFavourites().filter((item) => item !== id);
  saveFavourites(list);
  return list;
}

export function updateFavCountBadge() {
  const count = getFavourites().length;
  document.querySelectorAll(".nav-count").forEach((el) => {
    el.dataset.count = String(count);
    el.textContent = count > 0 ? String(count) : "";
    el.setAttribute("aria-label", `${count} saved favourites`);
  });
}

export function openMovieDetails(id) {
  if (!id) return;
  window.localStorage.setItem(STORAGE_MOVIE_ID, id);
  window.location.assign(`./movieInfo.html?id=${encodeURIComponent(id)}`);
}

export function getSelectedMovieId() {
  const params = new URLSearchParams(window.location.search);
  const queryId = params.get("id");
  if (queryId) {
    window.localStorage.setItem(STORAGE_MOVIE_ID, queryId);
    return queryId;
  }
  return window.localStorage.getItem(STORAGE_MOVIE_ID);
}

export function showToast(message, type = "info") {
  let container = document.querySelector(".notification");
  if (!container) {
    container = document.createElement("div");
    container.className = "notification";
    container.setAttribute("role", "status");
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  const icon =
    type === "success"
      ? ICONS.check
      : type === "removed"
      ? ICONS.trash
      : ICONS.info;

  toast.className = `toast toast-${type}`;
  toast.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  window.setTimeout(() => {
    toast.classList.remove("show");
    window.setTimeout(() => toast.remove(), 240);
  }, 2400);
}

export function renderSkeletonCards(count = 8) {
  return Array.from({ length: count })
    .map(
      () => `
        <div class="skeleton-card" aria-hidden="true">
          <div class="skeleton skeleton-poster"></div>
          <div class="skeleton-lines">
            <div class="skeleton skeleton-line"></div>
            <div class="skeleton skeleton-line short"></div>
            <div class="skeleton skeleton-line btn"></div>
          </div>
        </div>
      `
    )
    .join("");
}

export function bindPosterFallbacks(root = document) {
  root.querySelectorAll("img[data-poster-fallback]").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        if (img.src !== FALLBACK_POSTER) {
          img.src = FALLBACK_POSTER;
        }
      },
      { once: true }
    );
  });
}

export async function fetchOmdb(params, signal) {
  const url = new URL(API_BASE);
  url.searchParams.set("apikey", API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json();
}
