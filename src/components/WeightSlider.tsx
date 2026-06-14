interface Props {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  display?: string;
  onChange: (value: number) => void;
}

export default function WeightSlider({
  label,
  value,
  min = 0,
  max = 0.4,
  step = 0.01,
  hint,
  display,
  onChange,
}: Props) {
  return (
    <label className="weight-slider">
      <span className="weight-label">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="weight-value">{display ?? value.toFixed(2)}</span>
    </label>
  );
}
