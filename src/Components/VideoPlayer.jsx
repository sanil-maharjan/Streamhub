import { useState, useEffect } from "react";

export default function VideoPlayer({
  item,
  onBack,
  onSelectSimilar,
  isSaved,
  onToggleWatchLater,
}) {
  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

  const [trailerKey, setTrailerKey] = useState(null);
  const [similar, setSimilar] = useState([]);

  const [showTrailer, setShowTrailer] = useState(false);

  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);

  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [selectedServer, setSelectedServer] = useState(0);

  const SERVERS = [
    { name: "Server 1", getUrl: (id, s, ep) => type === "movie" ? `https://vidsrc.pro/embed/movie/${id}` : `https://vidsrc.pro/embed/tv/${id}/${s}/${ep}` },
    { name: "Server 2", getUrl: (id, s, ep) => type === "movie" ? `https://vidlink.pro/movie/${id}` : `https://vidlink.pro/tv/${id}/${s}/${ep}` },
    { name: "Server 3", getUrl: (id, s, ep) => type === "movie" ? `https://www.2embed.cc/embed/${id}` : `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${ep}` },
  ];

  const type = item.media_type === "tv" ? "tv" : "movie";

  // Fetch trailer + similar
  useEffect(() => {
    fetch(
      `https://api.themoviedb.org/3/${type}/${item.id}/videos?api_key=${API_KEY}`,
    )
      .then((res) => res.json())
      .then((data) => {
        const trailer = data.results?.find(
          (v) => v.site === "YouTube" && v.type === "Trailer",
        );
        setTrailerKey(trailer?.key || null);
      });

    fetch(
      `https://api.themoviedb.org/3/${type}/${item.id}/similar?api_key=${API_KEY}`,
    )
      .then((res) => res.json())
      .then((data) => setSimilar(data.results?.slice(0, 6) || []));
  }, [item]);

  // Fetch seasons
  useEffect(() => {
    if (type !== "tv") return;

    fetch(`https://api.themoviedb.org/3/tv/${item.id}?api_key=${API_KEY}`)
      .then((res) => res.json())
      .then((data) => {
        const seasonNumbers = data.seasons?.map((s) => s.season_number) || [];

        setSeasons(seasonNumbers);
      });
  }, [item]);

  // Fetch episodes when season changes
  useEffect(() => {
    if (type !== "tv") return;

    fetch(
      `https://api.themoviedb.org/3/tv/${item.id}/season/${selectedSeason}?api_key=${API_KEY}`,
    )
      .then((res) => res.json())
      .then((data) => {
        const episodeNumbers =
          data.episodes?.map((e) => e.episode_number) || [];

        setEpisodes(episodeNumbers);
      });
  }, [selectedSeason]);

  const embedUrl = SERVERS[selectedServer].getUrl(item.id, selectedSeason, selectedEpisode);

  return (
    <div className="player-view">
      <button className="back-btn" onClick={onBack}>
        ← Back to Browse
      </button>

      <div className="server-selector">
        {SERVERS.map((srv, i) => (
          <button
            key={i}
            className={`server-btn ${selectedServer === i ? "active" : ""}`}
            onClick={() => setSelectedServer(i)}
          >
            {srv.name}
          </button>
        ))}
      </div>

      <div className="video-container">
        {showTrailer && trailerKey ? (
          <iframe
            width="100%"
            height="600"
            src={`https://www.youtube.com/embed/${trailerKey}`}
            title="Trailer"
            allowFullScreen
          />
        ) : (
          <iframe
            key={embedUrl}
            width="100%"
            height="600"
            src={embedUrl}
            title="Movie Player"
            allowFullScreen
            allow="autoplay; fullscreen"
          />
        )}
      </div>

      <div className="video-info">
        <div className="title-row">
          <h1>{item.title || item.name}</h1>

          <button
            className={`save-btn ${isSaved ? "saved" : ""}`}
            onClick={onToggleWatchLater}
          >
            {isSaved ? "✓ Added to Watch Later" : "+ Add to Watch Later"}
          </button>
        </div>

        <p className="video-meta">
          ⭐ {item.vote_average?.toFixed(1)} / 10 •{" "}
          {item.release_date || item.first_air_date}
        </p>

        <p className="video-description">{item.overview}</p>

        {trailerKey && (
          <button
            className="trailer-btn"
            onClick={() => setShowTrailer(!showTrailer)}
          >
            {showTrailer ? "🎬 Watch Movie" : "▶ Watch Trailer"}
          </button>
        )}

        {type === "tv" && (
          <div className="episode-controls">
            <div>
              <label>Season</label>
              <select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
              >
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    Season {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Episode</label>
              <select
                value={selectedEpisode}
                onChange={(e) => setSelectedEpisode(e.target.value)}
              >
                {episodes.map((ep) => (
                  <option key={ep} value={ep}>
                    Episode {ep}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {similar.length > 0 && (
        <div className="recommendations-section">
          <h3>Similar Titles</h3>

          <div className="similar-grid">
            {similar.map(
              (sim) =>
                sim.poster_path && (
                  <div
                    key={sim.id}
                    className="similar-card"
                    onClick={() =>
                      onSelectSimilar({
                        ...sim,
                        media_type: item.media_type,
                      })
                    }
                  >
                    <img
                      src={`https://image.tmdb.org/t/p/w200${sim.poster_path}`}
                      alt="poster"
                    />

                    <p>{sim.title || sim.name}</p>
                  </div>
                ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
