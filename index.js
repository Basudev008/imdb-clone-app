import * as favourite from "./favourites.js";
import * as Info from "./movieInfo.js";
import {
  ICONS,
  bindPosterFallbacks,
  escapeHtml,
  fetchOmdb,
  getPosterUrl,
  hasValue,
  isFavourite,
  openMovieDetails,
  renderSkeletonCards,
  showToast,
  toggleFavourite,
  updateFavCountBadge,
} from "./utils.js";

updateFavCountBadge();

const searchBox = document.querySelector(".search-box");
const searchForm = document.querySelector("#search-form");
const searchClear = document.querySelector(".search-clear");
const searchList = document.querySelector(".search-list");
const resultsHeader = document.querySelector("#results-header");
const resultsTitle = document.querySelector("#results-title");
const resultsMeta = document.querySelector("#results-meta");
const movieInfoContainer = document.querySelector(".movie");
const favouritesContainer = document.querySelector(".favourites");

if (movieInfoContainer) {
  Info.movieInfo();
} else if (favouritesContainer) {
  favourite.displayFavouriteList();
} else {
  initHomePage();
}

function initHomePage() {
  let debounceTimer = null;
  let activeController = null;
  let lastQuery = "";

  const updateClearButton = () => {
    if (!searchClear) return;
    searchClear.classList.toggle("visible", searchBox.value.trim().length > 0);
  };

  const resetResults = () => {
    lastQuery = "";
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    if (resultsHeader) resultsHeader.hidden = true;
    searchList.innerHTML = "";
  };

  const runSearch = async (rawQuery) => {
    const query = rawQuery.trim();
    updateClearButton();

    if (!query) {
      resetResults();
      return;
    }

    if (query === lastQuery && searchList.querySelector(".movie-grid")) {
      return;
    }
    lastQuery = query;

    if (activeController) {
      activeController.abort();
    }
    activeController = new AbortController();

    if (resultsHeader) {
      resultsHeader.hidden = false;
      resultsTitle.textContent = `Results for "${query}"`;
      resultsMeta.textContent = "Searching…";
    }
    searchList.innerHTML = `<div class="movie-grid">${renderSkeletonCards(8)}</div>`;

    try {
      const data =
        query.length >= 3
          ? await fetchOmdb({ s: query, type: "movie" }, activeController.signal)
          : await fetchOmdb({ t: query }, activeController.signal);

      if (data.Response === "True") {
        const results = Array.isArray(data.Search) ? data.Search : [data];
        renderResults(results, query, data.totalResults);
      } else {
        renderStateMessage(
          ICONS.search,
          "No movies found",
          data.Error || `We couldn't find any movies matching "${query}".`
        );
        if (resultsMeta) resultsMeta.textContent = "0 results";
      }
    } catch (error) {
      if (error.name === "AbortError") return;
      renderStateMessage(
        ICONS.alert,
        "Something went wrong",
        "Unable to reach the movie database right now. Please try again."
      );
      if (resultsMeta) resultsMeta.textContent = "Error";
    }
  };

  const renderStateMessage = (icon, title, message) => {
    searchList.innerHTML = `
      <div class="state-panel">
        <div class="state-icon">${icon}</div>
        <h3 class="state-title">${escapeHtml(title)}</h3>
        <p class="state-text">${escapeHtml(message)}</p>
      </div>
    `;
  };

  const updateFavButtonState = (btn, saved) => {
    btn.classList.toggle("is-saved", saved);
    btn.setAttribute("aria-pressed", String(saved));
    btn.innerHTML = `${saved ? ICONS.starFilled : ICONS.starOutline}<span>${
      saved ? "Saved" : "Favourite"
    }</span>`;
  };

  const renderResults = (movies, query, totalResults) => {
    if (resultsHeader) {
      resultsHeader.hidden = false;
      resultsTitle.textContent = `Results for "${query}"`;
      const total = Number(totalResults);
      if (Number.isFinite(total) && total > movies.length) {
        resultsMeta.textContent = `Showing ${movies.length} of ${total.toLocaleString()}`;
      } else {
        resultsMeta.textContent = `${movies.length} ${
          movies.length === 1 ? "result" : "results"
        }`;
      }
    }

    const grid = document.createElement("div");
    grid.className = "movie-grid";

    movies.forEach((movie, index) => {
      const id = movie.imdbID;
      const saved = isFavourite(id);
      const poster = getPosterUrl(movie.Poster);
      const year = hasValue(movie.Year) ? movie.Year : "—";
      const type = hasValue(movie.Type) ? movie.Type : "movie";
      const ratingBadge = hasValue(movie.imdbRating)
        ? `<span class="badge badge-gold">${ICONS.starFilled}${escapeHtml(
            movie.imdbRating
          )}</span>`
        : "";

      const card = document.createElement("article");
      card.className = "movie-card";
      card.style.animationDelay = `${Math.min(index * 35, 280)}ms`;
      card.innerHTML = `
        <button type="button" class="poster-link" data-open="${escapeHtml(
          id
        )}" aria-label="View details for ${escapeHtml(movie.Title)}">
          <img
            src="${escapeHtml(poster)}"
            alt="${escapeHtml(movie.Title)} poster"
            class="movie-poster"
            loading="lazy"
            data-poster-fallback
          />
          <div class="poster-badges">
            <span class="badge badge-dark">${escapeHtml(type)}</span>
            ${ratingBadge}
          </div>
        </button>
        <div class="card-body">
          <button type="button" class="card-title-btn" data-open="${escapeHtml(
            id
          )}">${escapeHtml(movie.Title)}</button>
          <div class="card-meta">
            <span>${escapeHtml(year)}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-fav ${
              saved ? "is-saved" : ""
            }" data-fav="${escapeHtml(id)}" aria-pressed="${saved}">
              ${saved ? ICONS.starFilled : ICONS.starOutline}
              <span>${saved ? "Saved" : "Favourite"}</span>
            </button>
            <button type="button" class="btn btn-secondary btn-icon" data-open="${escapeHtml(
              id
            )}" title="More info" aria-label="More info about ${escapeHtml(
        movie.Title
      )}">
              ${ICONS.info}
            </button>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });

    searchList.innerHTML = "";
    searchList.appendChild(grid);
    bindPosterFallbacks(grid);

    grid.addEventListener("click", (event) => {
      const openTarget = event.target.closest("[data-open]");
      if (openTarget) {
        openMovieDetails(openTarget.dataset.open);
        return;
      }

      const favTarget = event.target.closest("[data-fav]");
      if (favTarget) {
        const movieId = favTarget.dataset.fav;
        const added = toggleFavourite(movieId);
        updateFavButtonState(favTarget, added);
        showToast(
          added ? "Added to favourites" : "Removed from favourites",
          added ? "success" : "removed"
        );
      }
    });
  };

  searchBox.addEventListener("input", () => {
    updateClearButton();
    window.clearTimeout(debounceTimer);
    if (!searchBox.value.trim()) {
      resetResults();
      return;
    }
    debounceTimer = window.setTimeout(() => runSearch(searchBox.value), 350);
  });

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      window.clearTimeout(debounceTimer);
      runSearch(searchBox.value);
    });
  }

  if (searchClear) {
    searchClear.addEventListener("click", () => {
      searchBox.value = "";
      updateClearButton();
      resetResults();
      searchBox.focus();
    });
  }

  document.querySelectorAll(".chip[data-query]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const query = chip.dataset.query || "";
      searchBox.value = query;
      updateClearButton();
      window.clearTimeout(debounceTimer);
      runSearch(query);
    });
  });

  updateClearButton();
}
