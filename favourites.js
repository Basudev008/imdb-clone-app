import {
  ICONS,
  bindPosterFallbacks,
  escapeHtml,
  fetchOmdb,
  getFavourites,
  getPosterUrl,
  hasValue,
  openMovieDetails,
  removeFavouriteById,
  renderSkeletonCards,
  showToast,
  updateFavCountBadge,
} from "./utils.js";

export async function displayFavouriteList() {
  const favouritesContainer = document.querySelector(".favourites");
  const subtitle = document.querySelector("#favourites-subtitle");

  const updateSubtitle = (count) => {
    if (!subtitle) return;
    if (count === 0) {
      subtitle.textContent = "Your watchlist is currently empty.";
    } else {
      subtitle.textContent = `${count} saved ${
        count === 1 ? "title" : "titles"
      } in your watchlist.`;
    }
  };

  const renderEmptyState = () => {
    updateSubtitle(0);
    favouritesContainer.innerHTML = `
      <div class="state-panel">
        <div class="state-icon">${ICONS.film}</div>
        <h2 class="state-title">No favourites yet</h2>
        <p class="state-text">
          Search for movies on the home page and tap Favourite to build your personal watchlist.
        </p>
        <a href="./index.html" class="btn btn-primary btn-lg">
          ${ICONS.search}
          <span>Explore Movies</span>
        </a>
      </div>
    `;
  };

  const favIds = getFavourites();
  updateFavCountBadge();

  if (favIds.length === 0) {
    renderEmptyState();
    return;
  }

  updateSubtitle(favIds.length);
  favouritesContainer.innerHTML = `<div class="movie-grid">${renderSkeletonCards(
    Math.min(favIds.length, 4)
  )}</div>`;

  const results = await Promise.allSettled(
    favIds.map((id) => fetchOmdb({ i: id }))
  );

  const movies = results
    .filter((res) => res.status === "fulfilled" && res.value?.Response === "True")
    .map((res) => res.value);

  if (movies.length === 0) {
    renderEmptyState();
    return;
  }

  const grid = document.createElement("div");
  grid.className = "movie-grid";

  movies.forEach((movie, index) => {
    const id = movie.imdbID;
    const poster = getPosterUrl(movie.Poster);
    const year = hasValue(movie.Year) ? movie.Year : "—";
    const runtime = hasValue(movie.Runtime) ? movie.Runtime : "";
    const meta = [year, runtime].filter(Boolean).join(" · ");
    const ratingBadge = hasValue(movie.imdbRating)
      ? `<span class="badge badge-gold">${ICONS.starFilled}${escapeHtml(
          movie.imdbRating
        )}</span>`
      : "";
    const type = hasValue(movie.Type) ? movie.Type : "movie";

    const card = document.createElement("article");
    card.className = "movie-card";
    card.dataset.movieId = id;
    card.style.animationDelay = `${Math.min(index * 40, 280)}ms`;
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
          <span>${escapeHtml(meta)}</span>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-secondary" data-open="${escapeHtml(
            id
          )}">
            ${ICONS.info}
            <span>Details</span>
          </button>
          <button type="button" class="btn btn-danger btn-icon" data-remove="${escapeHtml(
            id
          )}" title="Remove from favourites" aria-label="Remove ${escapeHtml(
      movie.Title
    )} from favourites">
            ${ICONS.trash}
          </button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  favouritesContainer.innerHTML = "";
  favouritesContainer.appendChild(grid);
  bindPosterFallbacks(grid);

  grid.addEventListener("click", (event) => {
    const openTarget = event.target.closest("[data-open]");
    if (openTarget) {
      openMovieDetails(openTarget.dataset.open);
      return;
    }

    const removeTarget = event.target.closest("[data-remove]");
    if (removeTarget) {
      const id = removeTarget.dataset.remove;
      const card = removeTarget.closest(".movie-card");
      const remaining = removeFavouriteById(id);

      if (card) {
        card.remove();
      }
      showToast("Removed from favourites", "removed");

      if (remaining.length === 0 || grid.children.length === 0) {
        renderEmptyState();
      } else {
        updateSubtitle(grid.children.length);
      }
    }
  });
}
