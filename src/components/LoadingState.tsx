export default function LoadingState() {
  return (
    <div className="loading-state">
      <div className="loading-card">
        <div className="skeleton skeleton-location" />
        <div className="skeleton skeleton-temp" />
        <div className="skeleton skeleton-condition" />
        <div className="skeleton-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton skeleton-detail" />
          ))}
        </div>
      </div>
    </div>
  );
}
