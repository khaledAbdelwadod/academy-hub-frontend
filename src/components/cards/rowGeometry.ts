/** Measuring the card row: its slots, and how far each one is from the middle of the row. */

/**
 * The slots (`li`) of the row, as an array.
 *
 * @param row - The scrolling row.
 * @returns Its slots, in the order they are written in the document.
 */
export function listSlots(row: HTMLUListElement): HTMLElement[] {
  return Array.from(row.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );
}

/**
 * Horizontal distance from a slot's centre to the row's centre; works left-to-right and right-to-left.
 * A slot that is scaled around its centre (see `index.css`) keeps the same centre, so its size does not matter here.
 *
 * @param slot - One slot of the row.
 * @param row - The scrolling row.
 * @returns Pixels; negative when the slot is left of the middle, positive when it is right of it.
 */
export function distanceFromMiddle(slot: HTMLElement, row: HTMLUListElement): number {
  const slotBox = slot.getBoundingClientRect();
  const rowBox = row.getBoundingClientRect();
  return slotBox.left + slotBox.width / 2 - (rowBox.left + rowBox.width / 2);
}
