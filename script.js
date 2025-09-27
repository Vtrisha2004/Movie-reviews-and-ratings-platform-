const API_KEY = 'e2003fde';
const searchInput = document.getElementById('searchInput');
const moviesContainer = document.getElementById('moviesContainer');
const suggestedContainer = document.getElementById('suggestedContainer');
const topRatedContainer = document.getElementById('topRatedContainer');
const latestContainer = document.getElementById('latestContainer');
const searchSection = document.getElementById('searchSection');

const randomMovieList = ['tt12392504', 'Avengers', 'hi nanna', 'Titanic', 'nun', 'Matrix', 'orange', 'kalki 2898 AD', 'Joker', 'Frozen'];

// Display movies on page load
window.addEventListener('load', () => {
  displayRandomMovies();
  displayTopRatedMovies();
  displayLatestMovies();
});

function displayRandomMovies() {
  suggestedContainer.innerHTML = '';
  const shuffled = randomMovieList.sort(() => 0.5 - Math.random()).slice(0, 6);
  shuffled.forEach(title => fetchMovieByTitle(title, suggestedContainer));
}

function displayTopRatedMovies() {
  const topRated = ['The Godfather', 'Pulp Fiction', 'Inception', 'The Dark Knight', 'Forrest Gump', 'Fight Club'];
  topRatedContainer.innerHTML = '';
  topRated.forEach(title => fetchMovieByTitle(title, topRatedContainer));
}

function displayLatestMovies() {
  const latest = ['Oppenheimer', 'Barbie', 'Dune', 'Guardians of the Galaxy', 'Mission Impossible', 'John Wick 4'];
  latestContainer.innerHTML = '';
  latest.forEach(title => fetchMovieByTitle(title, latestContainer));
}

function fetchMovieByTitle(title, container) {
  fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(title)}`)
    .then(res => res.json())
    .then(movie => {
      if(movie.Response === "True") {
        const movieEl = document.createElement('div');
        movieEl.classList.add('movie-card');
        movieEl.innerHTML = `
          <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/200x300'}" alt="${movie.Title}">
          <h3>${movie.Title}</h3>
        `;
        movieEl.addEventListener('click', () => openMovieModal(movie.imdbID));
        container.appendChild(movieEl);
      }
    });
}

// Search functionality
searchInput.addEventListener('keypress', function(e) {
  if(e.key === 'Enter') searchMovies(searchInput.value);
});

function searchMovies(query) {
  // Hide other sections
  document.getElementById('suggestedSection').style.display = 'none';
  document.getElementById('topRatedSection').style.display = 'none';
  document.getElementById('latestSection').style.display = 'none';
  searchSection.style.display = 'block';
  moviesContainer.innerHTML = '';

  fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}`)
    .then(res => res.json())
    .then(data => {
      if(data.Search) {
        data.Search.forEach(movie => {
          const movieEl = document.createElement('div');
          movieEl.classList.add('movie-card');
          movieEl.innerHTML = `
            <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/200x300'}" alt="${movie.Title}">
            <h3>${movie.Title}</h3>
          `;
          movieEl.addEventListener('click', () => openMovieModal(movie.imdbID));
          moviesContainer.appendChild(movieEl);
        });
      } else {
        moviesContainer.innerHTML = '<p>No results found!</p>';
      }
    });
}

// Modal & fixed star rating
function openMovieModal(id) {
  fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}&plot=full`)
    .then(res => res.json())
    .then(movie => {
      const modalBody = document.getElementById('modalBody');
      modalBody.innerHTML = `
        <img src="${movie.Poster !== "N/A" ? movie.Poster : 'https://via.placeholder.com/200x300'}" alt="${movie.Title}">
        <h2>${movie.Title} (${movie.Year})</h2>
        <p>${movie.Plot}</p>

        <div class="star-rating">
          <span class="star" data-value="1">★</span>
          <span class="star" data-value="2">★</span>
          <span class="star" data-value="3">★</span>
          <span class="star" data-value="4">★</span>
          <span class="star" data-value="5">★</span>
        </div>

        <textarea id="userReview" placeholder="Write your review..."></textarea>
        <button onclick="saveReviewFixedStars('${id}', '${movie.Title}')">Submit Review</button>
        <div id="reviewsContainer"></div>
      `;

      setupStars();
      displayReviewsFixedStars(id);
      document.getElementById('movieModal').style.display = 'flex';
    });
}

function closeModal() {
  document.getElementById('movieModal').style.display = 'none';
}

// Fixed 5-star rating setup
function setupStars() {
  document.querySelectorAll('.star-rating .star').forEach(star => {
    star.addEventListener('click', function() {
      const value = parseInt(this.getAttribute('data-value'));
      document.querySelectorAll('.star-rating .star').forEach(s => {
        s.classList.toggle('filled', parseInt(s.getAttribute('data-value')) <= value);
      });
      this.parentElement.setAttribute('data-rating', value);
    });
  });
}

// Save review with fixed stars
function saveReviewFixedStars(id, title) {
  const ratingContainer = document.querySelector('.star-rating');
  const rating = parseInt(ratingContainer.getAttribute('data-rating'));
  const review = document.getElementById('userReview').value;

  if(!rating || !review) return alert('Please select a rating and write a review');

  const reviews = JSON.parse(localStorage.getItem('reviews')) || {};
  if(!reviews[id]) reviews[id] = [];
  reviews[id].push({title, rating, review});
  localStorage.setItem('reviews', JSON.stringify(reviews));

  displayReviewsFixedStars(id);

  document.getElementById('userReview').value = '';
  document.querySelectorAll('.star-rating .star').forEach(s => s.classList.remove('filled'));
  ratingContainer.removeAttribute('data-rating');
}

// Display reviews
function displayReviewsFixedStars(id) {
  const reviews = JSON.parse(localStorage.getItem('reviews')) || {};
  const container = document.getElementById('reviewsContainer');
  container.innerHTML = '<h3>Reviews:</h3>';
  if(reviews[id]) {
    reviews[id].forEach(r => {
      container.innerHTML += `<p>${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)} | ${r.review}</p>`;
    });
  } else {
    container.innerHTML += '<p>No reviews yet!</p>';
  }
}
