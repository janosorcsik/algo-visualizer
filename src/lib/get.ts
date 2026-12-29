// Reads an index or key that the surrounding code guarantees exists, and
// fails loudly if it doesn't. The topic tests run every step generator, so a
// broken guarantee (an off-by-one, a misspelled node id) fails there instead
// of drawing `undefined`.

export function get<T>(
  source: { readonly [index: number]: T },
  index: number,
): T {
  const value = source[index];
  if (value === undefined) throw new RangeError(`No item at index ${index}`);
  return value;
}

export function lookup<T>(
  source: { readonly [key: string]: T },
  key: string,
): T {
  const value = source[key];
  if (value === undefined) throw new RangeError(`No entry for key "${key}"`);
  return value;
}
