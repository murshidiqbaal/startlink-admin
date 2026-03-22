export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <div
              key={j}
              className="h-5 rounded bg-secondary/60 animate-shimmer flex-1"
              style={{
                backgroundImage: "linear-gradient(90deg, transparent, hsl(228 10% 24% / 0.3), transparent)",
                backgroundSize: "200% 100%",
                animationDelay: `${i * 80}ms`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card p-5 space-y-3">
      <div className="h-4 w-24 rounded bg-secondary/60 animate-shimmer" style={{ backgroundImage: "linear-gradient(90deg, transparent, hsl(228 10% 24% / 0.3), transparent)", backgroundSize: "200% 100%" }} />
      <div className="h-8 w-16 rounded bg-secondary/60 animate-shimmer" style={{ backgroundImage: "linear-gradient(90deg, transparent, hsl(228 10% 24% / 0.3), transparent)", backgroundSize: "200% 100%" }} />
    </div>
  );
}
