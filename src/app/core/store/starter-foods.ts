import type { ServingUnit } from '../api/models';
import type { FoodRecord } from './records';

type ServingSeed = [name: string, unit: ServingUnit, grams: number, isDefault?: true];

/** Per 100 g: kcal, protein, carbohydrate, fat, fibre, sugar, saturated fat, sodium in mg. */
type NutrientSeed = [number, number, number, number, number, number, number, number];

type FoodSeed = [name: string, category: string, per100g: NutrientSeed, servings?: ServingSeed[]];

/**
 * Typical averages, not measurements of any specific product. Add new ones at the end only: the
 * position is the id, and it has to mean the same food on every device.
 */
const SEEDS: readonly FoodSeed[] = [
  ['Csirkemell (nyers, bőr nélkül)', 'Hús', [120, 22.5, 0, 2.6, 0, 0, 0.7, 70]],
  ['Sertéskaraj (nyers)', 'Hús', [143, 21.4, 0, 6, 0, 0, 2.2, 60]],
  ['Darált marhahús (20% zsír)', 'Hús', [254, 17.2, 0, 20, 0, 0, 7.7, 66]],
  ['Pulykamell (nyers)', 'Hús', [111, 24.1, 0, 1.2, 0, 0, 0.4, 63]],
  [
    'Tojás (egész, nyers)',
    'Tojás',
    [143, 12.6, 0.7, 9.5, 0, 0.4, 3.1, 142],
    [
      ['S', 'Piece', 48],
      ['M', 'Piece', 58, true],
      ['L', 'Piece', 68],
    ],
  ],
  ['Lazacfilé (nyers)', 'Hal', [208, 20.4, 0, 13.4, 0, 0, 3.1, 59]],
  [
    'Tonhalkonzerv (saját levében)',
    'Hal',
    [116, 25.5, 0, 0.8, 0, 0, 0.2, 247],
    [['konzerv', 'Can', 160, true]],
  ],
  ['Tehéntej 2,8%', 'Tejtermék', [60, 3.3, 4.7, 3.3, 0, 4.7, 2, 44], [['pohár', 'Cup', 250, true]]],
  [
    'Görög joghurt (0%)',
    'Tejtermék',
    [59, 10.2, 3.6, 0.4, 0, 3.2, 0.1, 36],
    [['pohár', 'Package', 150, true]],
  ],
  ['Túró (félzsíros)', 'Tejtermék', [121, 13, 3.5, 6, 0, 3.5, 3.8, 50]],
  ['Trappista sajt', 'Tejtermék', [330, 25, 1, 25, 0, 1, 16, 700], [['szelet', 'Slice', 25, true]]],
  ['Fehér rizs (száraz)', 'Gabona', [360, 7, 79, 0.7, 1.3, 0.1, 0.2, 5]],
  ['Teljes kiőrlésű tészta (száraz)', 'Gabona', [348, 13, 65, 2.5, 8, 3, 0.5, 8]],
  ['Zabpehely', 'Gabona', [379, 13.2, 67.7, 6.5, 10.1, 1, 1.1, 6], [['adag', 'Portion', 40, true]]],
  ['Burgonya (nyers)', 'Zöldség', [77, 2, 17.5, 0.1, 2.2, 0.8, 0, 6]],
  ['Fehér kenyér', 'Gabona', [265, 9, 49, 3.2, 2.7, 5, 0.7, 490], [['szelet', 'Slice', 30, true]]],
  ['Paradicsom', 'Zöldség', [18, 0.9, 3.9, 0.2, 1.2, 2.6, 0, 5]],
  ['Uborka', 'Zöldség', [15, 0.7, 3.6, 0.1, 0.5, 1.7, 0, 2]],
  ['Vöröshagyma', 'Zöldség', [40, 1.1, 9.3, 0.1, 1.7, 4.2, 0, 4]],
  ['Brokkoli', 'Zöldség', [34, 2.8, 6.6, 0.4, 2.6, 1.7, 0, 33]],
  [
    'Banán',
    'Gyümölcs',
    [89, 1.1, 22.8, 0.3, 2.6, 12.2, 0.1, 1],
    [
      ['kicsi', 'Piece', 90],
      ['közepes', 'Piece', 120, true],
      ['nagy', 'Piece', 150],
    ],
  ],
  [
    'Alma',
    'Gyümölcs',
    [52, 0.3, 13.8, 0.2, 2.4, 10.4, 0, 1],
    [
      ['kicsi', 'Piece', 130],
      ['közepes', 'Piece', 180, true],
      ['nagy', 'Piece', 240],
    ],
  ],
  [
    'Olívaolaj',
    'Zsiradék',
    [884, 0, 0, 100, 0, 0, 13.8, 2],
    [
      ['evőkanál', 'Tablespoon', 10, true],
      ['kávéskanál', 'Teaspoon', 3.5],
    ],
  ],
  ['Vaj', 'Zsiradék', [717, 0.9, 0.1, 81.1, 0, 0.1, 51.4, 11]],
  [
    'Mandula',
    'Olajos mag',
    [579, 21.2, 21.6, 49.9, 12.5, 4.4, 3.8, 1],
    [['marék', 'Handful', 30, true]],
  ],
  ['Vöröslencse (száraz)', 'Hüvelyes', [352, 24.6, 63.4, 1.1, 10.7, 2, 0.2, 6]],
];

/** The foods a new install starts with, so the diary can be used before anything was entered. */
export function starterFoods(): FoodRecord[] {
  return SEEDS.map(([name, category, per100g, servings = []], index) => {
    const id = index + 1;
    const [calories, proteinG, carbsG, fatG, fiberG, sugarG, saturatedFatG, sodiumMg] = per100g;

    return {
      id,
      name,
      brand: null,
      barcode: null,
      category,
      nutrientsPer100g: {
        calories,
        proteinG,
        carbsG,
        fatG,
        fiberG,
        sugarG,
        saturatedFatG,
        sodiumMg,
      },
      servingSizes: servings.map(([servingName, unit, grams, isDefault = false], sortOrder) => ({
        id: id * 100 + sortOrder,
        name: servingName,
        unit,
        grams,
        isDefault,
        sortOrder,
      })),
      modified: 0,
    };
  });
}
