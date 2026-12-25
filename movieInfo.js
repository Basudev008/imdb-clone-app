import {
  ICONS,
  bindPosterFallbacks,
  escapeHtml,
  fetchOmdb,
  getPosterUrl,
  getSelectedMovieId,
  hasValue,
  isFavourite,
  showToast,
  toggleFavourite,
  updateFavCountBadge,
} from "./utils.js";

export async function movieInfo() {
  const movieContainer = document.querySelector(".movie");
  const backdrop = document.querySelector("#detail-backdrop");
  const id = getSelectedMovieId();

  updateFavCountBadge();

  if (!id) {
    renderError("No movie selected", "Pick a movie from search or your favourites to inspect its details.");
    return;
  }

  renderSkeleton();

  try {
    const data = await fetchOmdb({ i: id, plot: "full" });
    if (data.Response !== "True") {
      renderError("Movie not found", data.Error || "We couldn't load details for this title.");
      return;
    }
    renderDetails(data);
  } catch {
    renderError("Couldn't load movie", "Please check your connection and try again.");
  }

  function renderSkeleton() {
    movieContainer.innerHTML = `
      <a href="./index.html" class="back-link">${ICONS.arrowLeft}<span>Back to search</span></a>
      <div class="detail-skeleton" aria-hidden="true">
        <div class="skeleton skeleton-poster" style="border-radius: 12px;"></div>
        <div style="display:flex; flex-direction:column; gap:1rem;">
          <div class="skeleton skeleton-line" style="height:36px; width:65%;"></div>
          <div class="skeleton skeleton-line" style="height:18px; width:40%;"></div>
          <div style="display:flex; gap:0.75rem; margin-top:0.5rem;">
            <div class="skeleton" style="height:68px; width:130px; border-radius:12px;"></div>
            <div class="skeleton" style="height:68px; width:130px; border-radius:12px;"></div>
          </div>
          <div class="skeleton skeleton-line" style="height:16px; width:95%; margin-top:0.75rem;"></div>
          <div class="skeleton skeleton-line" style="height:16px; width:90%;"></div>
          <div class="skeleton skeleton-line" style="height:16px; width:75%;"></div>
          <div class="skeleton skeleton-line btn" style="height:44px; width:200px; margin-top:1rem;"></div>
        </div>
      </div>
    `;
  }

  function renderError(title, message) {
    movieContainer.innerHTML = `
      <div class="state-panel">
        <div class="state-icon">${ICONS.alert}</div>
        <h1 class="state-title">${escapeHtml(title)}</h1>
        <p class="state-text">${escapeHtml(message)}</p>
        <a href="./index.html" class="btn btn-primary btn-lg">
          ${ICONS.arrowLeft}
          <span>Back to Home</span>
        </a>
      </div>
    `;
  }

  function renderDetails(movie) {
    document.title = `${movie.Title} (${movie.Year || ""}) — IMDb Clone`;

    const poster = getPosterUrl(movie.Poster);
    if (backdrop && hasValue(movie.Poster)) {
      backdrop.style.backgroundImage = `url("${movie.Poster}")`;
    }

    const saved = isFavourite(movie.imdbID);

    const metaParts = [];
    if (hasValue(movie.Rated)) {
      metaParts.push(`<span class="meta-pill">${escapeHtml(movie.Rated)}</span>`);
    }
    if (hasValue(movie.Year)) {
      metaParts.push(`<span>${escapeHtml(movie.Year)}</span>`);
    }
    if (hasValue(movie.Runtime)) {
      metaParts.push(`<span>${escapeHtml(movie.Runtime)}</span>`);
    }
    if (hasValue(movie.Type)) {
      metaParts.push(
        `<span style="text-transform:capitalize;">${escapeHtml(movie.Type)}</span>`
      );
    }

    const metaHtml = metaParts.join('<span class="meta-dot">•</span>');

    const genres = hasValue(movie.Genre)
      ? movie.Genre.split(",").map((g) => g.trim()).filter(Boolean)
      : [];

    const ratingCards = [];
    if (hasValue(movie.imdbRating)) {
      ratingCards.push(`
        <div class="rating-card primary">
          <span class="rating-source">IMDb Rating</span>
          <span class="rating-value">${ICONS.starFilled}${escapeHtml(
            movie.imdbRating
          )}<span style="font-size:0.85rem;font-weight:500;color:var(--text-secondary);">/10</span></span>
          ${
            hasValue(movie.imdbVotes)
              ? `<span class="rating-sub">${escapeHtml(movie.imdbVotes)} votes</span>`
              : ""
          }
        </div>
      `);
    }

    if (Array.isArray(movie.Ratings)) {
      movie.Ratings.filter(
        (r) => r.Source && r.Source !== "Internet Movie Database"
      ).forEach((r) => {
        ratingCards.push(`
          <div class="rating-card">
            <span class="rating-source">${escapeHtml(r.Source)}</span>
            <span class="rating-value">${escapeHtml(r.Value)}</span>
          </div>
        `);
      });
    } else if (hasValue(movie.Metascore)) {
      ratingCards.push(`
        <div class="rating-card">
          <span class="rating-source">Metascore</span>
          <span class="rating-value">${escapeHtml(movie.Metascore)}/100</span>
        </div>
      `);
    }

    const credits = [
      { label: "Director", value: movie.Director },
      { label: "Writers", value: movie.Writer },
      { label: "Cast", value: movie.Actors },
    ].filter((item) => hasValue(item.value));

    const extraDetails = [
      { label: "Released", value: movie.Released },
      { label: "Language", value: movie.Language },
      { label: "Country", value: movie.Country },
      { label: "Awards", value: movie.Awards },
      { label: "Box Office", value: movie.BoxOffice },
      { label: "Production", value: movie.Production },
      { label: "DVD Release", value: movie.DVD },
      { label: "IMDb ID", value: movie.imdbID },
    ].filter((item) => hasValue(item.value));

    const imdbUrl = `https://www.imdb.com/title/${encodeURIComponent(
      movie.imdbID
    )}/`;

    movieContainer.innerHTML = `
      <a href="./index.html" class="back-link">${ICONS.arrowLeft}<span>Back to search</span></a>

      <article class="detail-hero">
        <div class="detail-poster-wrap">
          <img
            src="${escapeHtml(poster)}"
            alt="${escapeHtml(movie.Title)} poster"
            class="detail-poster"
            data-poster-fallback
          />
        </div>

        <div class="detail-content">
          <div>
            <h1 class="detail-title">${escapeHtml(movie.Title)}</h1>
            ${metaHtml ? `<div class="detail-meta-row" style="margin-top:0.65rem;">${metaHtml}</div>` : ""}
          </div>

          ${
            genres.length > 0
              ? `<div class="genre-list">${genres
                  .map((g) => `<span class="genre-pill">${escapeHtml(g)}</span>`)
                  .join("")}</div>`
              : ""
          }

          ${
            ratingCards.length > 0
              ? `<div class="ratings-strip">${ratingCards.join("")}</div>`
              : ""
          }

          <div class="detail-plot-block">
            <h2>Synopsis</h2>
            <p class="detail-plot">${escapeHtml(
              hasValue(movie.Plot) ? movie.Plot : "Plot summary not available."
            )}</p>
          </div>

          <div class="detail-actions">
            <button
              type="button"
              class="btn btn-lg ${saved ? "btn-fav is-saved" : "btn-primary"}"
              id="detail-fav-btn"
              aria-pressed="${saved}"
            >
              ${saved ? ICONS.starFilled : ICONS.starOutline}
              <span>${saved ? "Saved in Favourites" : "Add to Favourites"}</span>
            </button>
            <a
              href="${imdbUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary btn-lg"
            >
              <span>View on IMDb</span>
              ${ICONS.external}
            </a>
          </div>

          ${
            credits.length > 0
              ? `<div class="credits-list">
                  ${credits
                    .map(
                      (item) => `
                        <div>
                          <div class="credit-item-label">${escapeHtml(item.label)}</div>
                          <div class="credit-item-value">${escapeHtml(item.value)}</div>
                        </div>
                      `
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
      </article>

      ${
        extraDetails.length > 0
          ? `<section class="detail-grid-section">
              <h2>Movie Details</h2>
              <div class="info-grid">
                ${extraDetails
                  .map(
                    (item) => `
                      <div class="info-item">
                        <div class="info-label">${escapeHtml(item.label)}</div>
                        <div class="info-value">${escapeHtml(item.value)}</div>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </section>`
          : ""
      }
    `;

    bindPosterFallbacks(movieContainer);

    const favBtn = document.querySelector("#detail-fav-btn");
    if (favBtn) {
      favBtn.addEventListener("click", () => {
        const added = toggleFavourite(movie.imdbID);
        favBtn.className = `btn btn-lg ${added ? "btn-fav is-saved" : "btn-primary"}`;
        favBtn.setAttribute("aria-pressed", String(added));
        favBtn.innerHTML = `${added ? ICONS.starFilled : ICONS.starOutline}<span>${
          added ? "Saved in Favourites" : "Add to Favourites"
        }</span>`;
        showToast(
          added ? "Added to favourites" : "Removed from favourites",
          added ? "success" : "removed"
        );
      });
    }
  }
}
