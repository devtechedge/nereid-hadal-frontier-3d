export default function LoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-title">NEREID</div>
      <div className="loading-sub">INITIALISING HADAL FRONTIER SURVEY</div>
      <div className="loading-line"><span /></div>
      <div className="loading-sub" style={{ marginTop: 18 }}>
        DESCENDING TO 3,800 METRES
      </div>
    </div>
  );
}
