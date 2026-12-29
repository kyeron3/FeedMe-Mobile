import { Nutrients } from '../core/api/models';

/** Nutrient arithmetic, used for the previews on screen and for the figures that get stored. */

export const ZERO_NUTRIENTS: Nutrients = {
  calories: 0,
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
  fiberG: 0,
  sugarG: 0,
  saturatedFatG: 0,
  sodiumMg: 0,
};

export function scaleNutrients(nutrients: Nutrients, factor: number): Nutrients {
  return {
    calories: nutrients.calories * factor,
    proteinG: nutrients.proteinG * factor,
    carbsG: nutrients.carbsG * factor,
    fatG: nutrients.fatG * factor,
    fiberG: nutrients.fiberG * factor,
    sugarG: nutrients.sugarG * factor,
    saturatedFatG: nutrients.saturatedFatG * factor,
    sodiumMg: nutrients.sodiumMg * factor,
  };
}

/** What `grams` of a food contributes, from its per-100 g values. */
export function forGrams(per100g: Nutrients, grams: number): Nutrients {
  return scaleNutrients(per100g, grams / 100);
}

export function sumNutrients(items: readonly Nutrients[]): Nutrients {
  return items.reduce(
    (total, n) => ({
      calories: total.calories + n.calories,
      proteinG: total.proteinG + n.proteinG,
      carbsG: total.carbsG + n.carbsG,
      fatG: total.fatG + n.fatG,
      fiberG: total.fiberG + n.fiberG,
      sugarG: total.sugarG + n.sugarG,
      saturatedFatG: total.saturatedFatG + n.saturatedFatG,
      sodiumMg: total.sodiumMg + n.sodiumMg,
    }),
    ZERO_NUTRIENTS,
  );
}
