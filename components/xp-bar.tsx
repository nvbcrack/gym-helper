export function XpBar({ xp, progress, label }: { xp: number; progress: number; label: string }) {
  return (
    <div className="mt-5">
      <div className="h-2 w-full overflow-hidden rounded-full bg-paper">
        <div className="animate-fill h-full rounded-full bg-accent" style={{ width: `${Math.max(progress * 100, 2)}%` }} />
      </div>
      <div className="mt-2 flex items-baseline justify-between text-xs">
        <span className="font-semibold tabular-nums">{xp.toLocaleString()} XP</span>
        <span className="text-muted">{label}</span>
      </div>
    </div>
  );
}
