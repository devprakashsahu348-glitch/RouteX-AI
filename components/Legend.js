// Explains the labels used on results, so nothing is mistaken for confirmed.
export default function Legend() {
  return (
    <section className="legend" aria-label="How to read the labels">
      <h2 style={{ fontSize: '1.1rem' }}>How to read the labels</h2>
      <ul>
        <li><span className="badge live">LIVE</span> A flight price returned by a live price check. Seats can still sell out.</li>
        <li><span className="badge estimated">ESTIMATED</span> Worked out from distance. Not a timetable and not a confirmed fare.</li>
        <li><span className="conf verified"><i />Verified connection</span> Checked by an administrator with the official operator. Seats are still not guaranteed.</li>
        <li><span className="conf reported"><i />Reported</span> Someone says this connection is wrong and the report is not resolved yet.</li>
      </ul>
      <p className="muted sm" style={{ margin: 0 }}>Availability is never confirmed here. Check with the official operator before you book.</p>
    </section>
  );
}
