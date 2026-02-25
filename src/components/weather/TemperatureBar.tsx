interface TemperatureBarProps {
  tempMin: number;
  tempMax: number;
  globalMin: number;
  globalMax: number;
}

export default function TemperatureBar({ tempMin, tempMax, globalMin, globalMax }: TemperatureBarProps) {
  const range = globalMax - globalMin || 1;
  const leftPercent = ((tempMin - globalMin) / range) * 100;
  const widthPercent = ((tempMax - tempMin) / range) * 100;

  return (
    <div className="relative h-1.5 w-full rounded-full" style={{ background: "rgba(255,255,255,0.15)" }}>
      <div
        className="absolute top-0 h-full rounded-full"
        style={{
          left: `${leftPercent}%`,
          width: `${Math.max(widthPercent, 8)}%`,
          background: "linear-gradient(to right, var(--accent-cool), var(--accent-warm))",
        }}
        aria-hidden="true"
      />
    </div>
  );
}
