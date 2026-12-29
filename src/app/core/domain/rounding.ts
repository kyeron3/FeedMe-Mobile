import { Nutrients } from '../api/models';

/**
 * Rounds the way the FeedMe server does: an exact half goes to the even neighbour, not always
 * upwards. Kept identical so the same meal comes to the same figure in both apps.
 */
export function round(value: number, decimals = 0): number {
  // Only a number that ends in exactly this binary fraction can be a true half. 2.675 looks like
  // one, but what is stored is a hair less, and toFixed rounds what is stored.
  const halves = value * 2 ** (decimals + 1);
  const isHalf = Number.isInteger(halves) && halves % 2 !== 0;

  // Adding zero turns the -0 that a small negative number rounds to into a plain 0.
  if (!isHalf) return Number(value.toFixed(decimals)) + 0;

  const factor = 10 ** decimals;
  const floor = Math.floor(value * factor);
  return (floor + Math.abs(floor % 2)) / factor + 0;
}

export function roundNutrients(nutrients: Nutrients, decimals = 2): Nutrients {
  return {
    calories: round(nutrients.calories, decimals),
    proteinG: round(nutrients.proteinG, decimals),
    carbsG: round(nutrients.carbsG, decimals),
    fatG: round(nutrients.fatG, decimals),
    fiberG: round(nutrients.fiberG, decimals),
    sugarG: round(nutrients.sugarG, decimals),
    saturatedFatG: round(nutrients.saturatedFatG, decimals),
    sodiumMg: round(nutrients.sodiumMg, decimals),
  };
}
