export default function Loader({ fullPage = false, label = 'Loading...' }) {
  return (
    <div className={fullPage ? 'loader loader--full' : 'loader'} role="status" aria-live="polite">
      <span className="loader__spinner" />
      <span>{label}</span>
    </div>
  );
}
