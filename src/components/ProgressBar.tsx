interface Props {
  percent: number
  label: string
}

export function ProgressBar({ percent, label }: Props) {
  const value = Math.min(100, Math.max(0, percent))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2 w-full overflow-hidden rounded-full bg-saddle"
    >
      <div className="h-full rounded-full bg-blood" style={{ width: `${String(value)}%` }} />
    </div>
  )
}
