// Token-verification surface (plan Task 2, Step 2). Replaced by the real
// app shell in Task 9.
export default function App() {
  return (
    <div className="min-h-screen bg-carbon p-12 text-ink">
      <p className="font-display text-6xl tracking-[-0.03em]">ARCHIVO EXPANDED</p>
      <p className="font-body text-ink-dim">Instrument Sans body copy.</p>
      <p className="font-data tracking-[0.24em] text-hot">00.000 / 11.111</p>
      <div className="hairline shadow-panel mt-8 bg-raised p-8">raised</div>
      <div className="hairline shadow-signal mt-4 bg-float p-8">float</div>
    </div>
  );
}
