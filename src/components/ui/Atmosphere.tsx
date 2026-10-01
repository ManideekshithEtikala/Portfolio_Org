export default function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atmosphere-light light-mint" /><div className="atmosphere-light light-blue" />
      <div className="atmosphere-grid" />
      <svg className="atmosphere-circuits" viewBox="0 0 1600 1000" fill="none" preserveAspectRatio="xMidYMid slice">
        <g stroke="currentColor" strokeWidth="0.75">
          <path d="M0 155H185L270 240V485L355 570H500M0 177H170L248 255V493L335 592H485M1600 150H1360L1290 220V370L1190 470H1035M1600 175H1372L1312 235V381L1210 492H1055" />
          <path d="M0 815H240L315 740H535M0 840H255L330 765H552M1600 780H1410L1350 720V595L1270 515M1600 806H1425L1374 737V612L1292 531" />
          <circle cx="500" cy="570" r="4" /><circle cx="485" cy="592" r="3" /><circle cx="1035" cy="470" r="4" /><circle cx="1055" cy="492" r="3" /><circle cx="535" cy="740" r="4" /><circle cx="552" cy="765" r="3" />
        </g>
        <g fill="currentColor"><circle cx="185" cy="155" r="2" /><circle cx="1360" cy="150" r="2" /><circle cx="315" cy="740" r="2" /><circle cx="1410" cy="780" r="2" /></g>
      </svg>
      <div className="atmosphere-horizon" /><div className="atmosphere-grain" />
      <div className="edge-coordinate coordinate-left">ME / ENGINEERING SYSTEMS</div><div className="edge-coordinate coordinate-right">CONTEXT · REASON · BUILD</div>
    </div>
  );
}
