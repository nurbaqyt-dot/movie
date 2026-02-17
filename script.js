const API_KEY = "b01cddd2";
const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;

let favorites = JSON.parse(localStorage.getItem("myMovies")) || [];

function showPage(pageId) {
  document
    .querySelectorAll(".page")
    .forEach((page) => (page.style.display = "none"));
  document.getElementById(pageId).style.display = "block";

  if (pageId === "favorites-page") {
    renderFavorites();
  }
}

async function loadInitialMovies() {
  const titles = [
    "Batman",
    "Avengers",
    "Inception",
    "Interstellar",
    "Spider-Man",
    "Joker",
  ];
  const container = document.getElementById("popular-movies");
  container.innerHTML = "";

  for (let t of titles) {
    const response = await fetch(`${BASE_URL}&t=${t}`);
    const data = await response.json();
    if (data.Response === "True") {
      displayMovieCard(data, "popular-movies");
    }
  }
}

async function searchMovies() {
  const query = document.getElementById("searchInput").value;
  if (!query) return;

  const response = await fetch(`${BASE_URL}&s=${query}`);
  const data = await response.json();
  const container = document.getElementById("search-results");
  container.innerHTML = "";

  if (data.Search) {
    data.Search.forEach((item) => displayMovieCard(item, "search-results"));
  } else {
    container.innerHTML = "<p>No results found.</p>";
  }
}

function displayMovieCard(movie, elementId) {
  const container = document.getElementById(elementId);
  const isFavorite = favorites.find((f) => f.imdbID === movie.imdbID);

  const card = document.createElement("div");
  card.className = "movie-card";
  card.innerHTML = `
        <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/200x300"}" alt="${movie.Title}">
        <h4>${movie.Title}</h4>
        <p>${movie.Year}</p>
        <button class="btn-fav ${isFavorite ? "added" : ""}" onclick="manageFavorites('${movie.imdbID}', '${movie.Title.replace(/'/g, "")}', '${movie.Poster}')">
            ${isFavorite ? "Saved" : "Add to Favorites"}
        </button>
    `;
  container.appendChild(card);
}

function manageFavorites(id, title, poster) {
  const index = favorites.findIndex((f) => f.imdbID === id);

  if (index === -1) {
    favorites.push({ imdbID: id, Title: title, Poster: poster });
  } else {
    favorites.splice(index, 1);
  }

  localStorage.setItem("myMovies", JSON.stringify(favorites));

  if (document.getElementById("favorites-page").style.display === "block") {
    renderFavorites();
  } else {
    showPage("home");
    loadInitialMovies();
  }
}

function renderFavorites() {
  const container = document.getElementById("fav-movies");
  container.innerHTML = "";

  if (favorites.length === 0) {
    container.innerHTML = "<p>Your list is empty.</p>";
    return;
  }

  favorites.forEach((movie) => {
    const card = document.createElement("div");
    card.className = "movie-card";
    card.innerHTML = `
            <img src="${movie.Poster}" alt="${movie.Title}">
            <h4>${movie.Title}</h4>
            <button class="btn-fav added" onclick="manageFavorites('${movie.imdbID}')">Remove</button>
        `;
    container.appendChild(card);
  });
}

loadInitialMovies();
