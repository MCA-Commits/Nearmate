function SimpleBarList({ items = [], nameKey = 'name', valueKey = 'count' }) {
  const max = Math.max(1, ...items.map((item) => Number(item[valueKey] || 0)));

  if (!items.length) {
    return (
      <p className="text-sm text-text-secondary">
        No data for the selected range.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item, idx) => {
        const name = item[nameKey] || `Item ${idx + 1}`;
        const value = Number(item[valueKey] || 0);
        return (
          <li key={`${name}-${idx}`}>
            <div className="flex items-center justify-between gap-3 text-sm mb-1">
              <span className="font-medium text-text-primary truncate">
                {name}
              </span>
              <span className="text-text-secondary shrink-0">{value}</span>
            </div>
            <div className="h-2 rounded-full bg-background overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.max(4, (value / max) * 100)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default SimpleBarList;
