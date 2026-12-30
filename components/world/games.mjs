// Every puzzle starts in the goal state. Playing the same switches again
// always reverses the scramble, so each round has at least one solution.
export const solved = 0b111111111;
export function flip(board, tile) {
  for (let i = 0; i < 9; i++) {
    const dx = Math.abs((i % 3) - (tile % 3));
    const dy = Math.abs(Math.floor(i / 3) - Math.floor(tile / 3));
    if (dx + dy <= 1) board ^= 1 << i;
  }
  return board;
}
export function puzzle(round) {
  const sets = [
    [2, 6],
    [0, 1, 4],
    [1, 2, 6, 8],
    [1, 3, 5, 7],
    [0, 2, 3, 4, 6, 8],
  ];
  return sets[round % sets.length].reduce(flip, solved);
}
export function shuffle(random = Math.random) {
  const cards = Array.from({ length: 12 }, (_, i) => i % 6);
  for (let i = cards.length - 1; i > 0; i--) {
    const r = Math.floor(random() * (i + 1));
    [cards[r], cards[i]] = [cards[i], cards[r]];
  }
  return cards;
}
