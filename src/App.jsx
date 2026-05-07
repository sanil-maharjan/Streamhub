import React, { useState, useEffect } from "react";
import Navbar from "./Components/Navbar";
import MovieCard from "./Components/MovieCard";
import VideoPlayer from "./Components/VideoPlayer";

export default function App() {
  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

  const [content, setContent] = useState([]);
  const [selectedContent, setSelectedContent] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");

  const [loading, setLoading] = useState(false);

  const [watchLaterList, setWatchLaterList] = useState(() => {
    const saved = localStorage.getItem("watchLater");
    return saved ? JSON.parse(saved) : [];
  });

  const [showWatchLater, setShowWatchLater] = useState(false);

  useEffect(() => {
    localStorage.setItem("watchLater", JSON.stringify(watchLaterList));
  }, [watchLaterList]);

  useEffect(() => {
    if (showWatchLater) return;

    setLoading(true);

    let url = `https://api.themoviedb.org/3/trending/all/week?api_key=${API_KEY}`;

    if (searchQuery) {
      url = `https://api.themoviedb.org/3/search/multi?api_key=${API_KEY}&query=${searchQuery}`;
    } else if (selectedGenre) {
      url = `https://api.themoviedb.org/3/discover/movie?api_key=${API_KEY}&with_genres=${selectedGenre}`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setContent(data.results || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [searchQuery, selectedGenre, API_KEY, showWatchLater]);

  const toggleWatchLater = (item) => {
    const exists = watchLaterList.find((m) => m.id === item.id);

    if (exists) {
      setWatchLaterList(watchLaterList.filter((m) => m.id !== item.id));
    } else {
      setWatchLaterList([...watchLaterList, item]);
    }
  };

  if (selectedContent) {
    const isSaved = watchLaterList.some((m) => m.id === selectedContent.id);

    return (
      <VideoPlayer
        item={selectedContent}
        onBack={() => setSelectedContent(null)}
        onSelectSimilar={(item) => setSelectedContent(item)}
        isSaved={isSaved}
        onToggleWatchLater={() => toggleWatchLater(selectedContent)}
      />
    );
  }

  const displayContent = showWatchLater ? watchLaterList : content;

  return (
    <div className="main-layout">
      <Navbar
        onSearch={(q) => {
          setSearchQuery(q);
          if (q) setSelectedGenre("");
        }}
        onGenreSelect={(g) => {
          setSelectedGenre(g);
          setSearchQuery("");
        }}
        onToggleWatchLaterView={() => setShowWatchLater(!showWatchLater)}
        showingWatchLater={showWatchLater}
      />

      <main className="main-content">
        <h1>
          {showWatchLater
            ? "My Watch Later List"
            : searchQuery
              ? `Search: ${searchQuery}`
              : selectedGenre
                ? "Filtered by Genre"
                : "Trending Now"}
        </h1>

        {loading ? (
          <p className="empty-state">Loading movies...</p>
        ) : displayContent.length === 0 ? (
          <p className="empty-state">No content found.</p>
        ) : (
          <div className="content-grid">
            {displayContent.map(
              (item) =>
                item.poster_path && (
                  <MovieCard
                    key={item.id}
                    item={item}
                    onClick={() => setSelectedContent(item)}
                  />
                ),
            )}
          </div>
        )}
      </main>
    </div>
  );
}
