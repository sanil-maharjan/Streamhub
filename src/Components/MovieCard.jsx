export default function MovieCard({ item, onClick }) {
  const img = `https://image.tmdb.org/t/p/w500${item.poster_path}`;

  const title = item.title || item.name;

  const rating = item.vote_average ? item.vote_average.toFixed(1) : "NR";

  return (
    <div className="content-card" onClick={onClick}>
      <div className="card-rating">⭐ {rating}</div>

      <img
        src={img}
        alt={title}
        className="poster-img"
        loading="lazy"
        onError={(e) => (e.target.src = "https://via.placeholder.com/500x750")}
      />

      <h3 className="card-title">{title}</h3>
    </div>
  );
}
