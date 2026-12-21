import { filters, canFilter } from '../studio';
export default function Filters({ value, onChange }) {
  return canFilter ? (
    <div className="filters">
      {filters.map(([name, css], i) => (
        <button key={name} aria-pressed={value === i} onClick={() => onChange(i)}>
          <i style={{ filter: css }} />
          {name}
        </button>
      ))}
    </div>
  ) : (
    <p>
      Photo filters need a browser with Canvas filter support. You can still use the original color.
    </p>
  );
}
