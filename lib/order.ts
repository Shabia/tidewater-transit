/** Something to put in order by, smallest first. */
type Rank<Item> = (item: Item) => number;

/** Sorts by the first rank, then the second where that's a tie, and so on. Anything still tied keeps its place. */
export const sortBy = <Item>(items: readonly Item[], ...ranks: Rank<Item>[]) =>
  items.toSorted((a, b) => {
    for (const rank of ranks) {
      const difference = rank(a) - rank(b);
      if (difference !== 0) return difference;
    }
    return 0;
  });

/** A rank that puts items where `test` is true first, or does nothing when it's off. */
export const first =
  <Item>(test: (item: Item) => boolean, on = true): Rank<Item> =>
  (item) =>
    on && !test(item) ? 1 : 0;
