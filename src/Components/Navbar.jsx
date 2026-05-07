import { useState, useEffect } from "react";

export default function Navbar({
  onSearch,
  onGenreSelect,
  onToggleWatchLaterView,
  showingWatchLater,
}) {
  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

  const [query, setQuery] = useState("");
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}`)
      .then((res) => res.json())
      .then((data) => setGenres(data.genres || []));
  }, [API_KEY]);

  useEffect(() => {
    const delay = setTimeout(() => {
      onSearch(query.trim());
    }, 500);

    return () => clearTimeout(delay);
  }, [query]);

  return (
    <nav className="navbar">
      <div className="logo" onClick={() => window.location.reload()}>
        📺 StreamHub
      </div>

      <div className="search-controls">
        <input
          type="text"
          placeholder="Search movies & shows..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={showingWatchLater}
        />

        <select
          onChange={(e) => onGenreSelect(e.target.value)}
          disabled={showingWatchLater}
        >
          <option value="">All Genres</option>

          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <button className="watch-later-toggle" onClick={onToggleWatchLaterView}>
        {showingWatchLater ? "Back to Browse" : "🔖 Watch Later"}
      </button>
    </nav>
  );
}
