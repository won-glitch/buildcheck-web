{Object.entries(
  USE_CATEGORIES.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {})
).map(([categoryName, items]) => (
  <optgroup key={categoryName} label={`── ${categoryName} ──`}>
    {items.map((u) => (
      <option key={u.id} value={u.id}>
        {u.label}
      </option>
    ))}
  </optgroup>
))}