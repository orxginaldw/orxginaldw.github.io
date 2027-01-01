function distance(left: string, right: string, limit: number) {
  if (Math.abs(left.length - right.length) > limit) return limit + 1;
  const grid = Array.from({ length: left.length + 1 }, () => Array(right.length + 1).fill(0));
  for (let index = 0; index <= left.length; index++) grid[index][0] = index;
  for (let index = 0; index <= right.length; index++) grid[0][index] = index;
  for (let row = 1; row <= left.length; row++) {
    let best = grid[row][0];
    for (let col = 1; col <= right.length; col++) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1;
      grid[row][col] = Math.min(grid[row - 1][col] + 1, grid[row][col - 1] + 1, grid[row - 1][col - 1] + cost);
      if (row > 1 && col > 1 && left[row - 1] === right[col - 2] && left[row - 2] === right[col - 1]) {
        grid[row][col] = Math.min(grid[row][col], grid[row - 2][col - 2] + 1);
      }
      if (grid[row][col] < best) best = grid[row][col];
    }
    if (best > limit) return limit + 1;
  }
  return grid[left.length][right.length];
}

export function find(value: string, names: string[]) {
  if (!value.trim()) return "";
  const name = names.find((name) => name.toLowerCase().startsWith(value.toLowerCase()));
  if (name) return name;
  const typed = value.toLowerCase();
  const limit = typed.length <= 2 ? 0 : typed.length <= 5 ? 1 : 2;
  if (limit) {
    let match = "";
    let score = limit + 1;
    for (const name of names) {
      const next = distance(typed, name.toLowerCase(), limit);
      if (next < score) {
        score = next;
        match = name;
      }
    }
    return match;
  }
  return "";
}
