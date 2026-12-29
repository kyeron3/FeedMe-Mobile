import 'fake-indexeddb/auto';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, forkJoin, Observable } from 'rxjs';
import { Notifications } from '../notifications/notifications';
import { LocalDatabase } from '../store/local-database';
import { DiaryApi } from './diary-api';
import { FoodItemsApi } from './food-items-api';
import {
  CreateDiaryEntryRequest,
  FoodItem,
  SaveDailyNeedsRequest,
  SaveProfileRequest,
  SaveRecipeRequest,
} from './models';
import { OverviewApi } from './overview-api';
import { ProfileApi } from './profile-api';
import { RecipesApi } from './recipes-api';
import { ShoppingApi } from './shopping-api';

const DAY = '2027-01-04';
const NEXT = '2027-01-05';

const PROFILE: SaveProfileRequest = {
  displayName: null,
  sex: 'Male',
  birthDate: '1990-01-01',
  heightCm: 180,
  weightKg: 80,
  bodyFatPercent: null,
  bmrOverride: null,
  targetProteinG: 150,
  targetCarbsG: 200,
  targetFatG: 60,
};

const NEEDS: SaveDailyNeedsRequest = {
  date: DAY,
  bmrKcal: null,
  neatKcal: 0,
  hitKcal: 0,
  targetProteinG: null,
  targetCarbsG: null,
  targetFatG: null,
  weightKg: null,
};

const get = <T>(source: Observable<T>): Promise<T> => firstValueFrom(source);
const failure = (source: Observable<unknown>): Promise<{ status: number }> =>
  firstValueFrom(source).then(
    () => Promise.reject(new Error('This should have been refused.')),
    (error) => error,
  );

/** The app closed and opened again: nothing in memory, only what reached the database. */
const restart = (): void => void TestBed.resetTestingModule();

const diary = () => TestBed.inject(DiaryApi);
const foods = () => TestBed.inject(FoodItemsApi);
const recipes = () => TestBed.inject(RecipesApi);

async function food(name: string): Promise<FoodItem> {
  const found = await get(foods().search({ search: name }));
  expect(found.items.length, name).toBeGreaterThan(0);
  return found.items[0];
}

const log = (request: Partial<CreateDiaryEntryRequest>) =>
  get(diary().create({ date: DAY, mealType: 'Lunch', ...request }));

async function cook(): Promise<SaveRecipeRequest> {
  const [chicken, rice] = [await food('csirkemell'), await food('rizs')];

  return {
    name: 'Csirkés rizs',
    servings: 4,
    ingredients: [
      { foodItemId: chicken.id, quantityGrams: 600, sortOrder: 0 },
      { foodItemId: rice.id, quantityGrams: 400, sortOrder: 1 },
    ],
  };
}

describe('the data services, on the device', () => {
  beforeEach(async () => {
    restart();
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase('feedme');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  });

  afterEach(async () => {
    // Releases the connection, or the next test could not delete the database.
    const database = TestBed.inject(LocalDatabase) as unknown as {
      connection: Promise<IDBDatabase>;
    };
    (await database.connection)?.close();
  });

  it('starts with the built-in foods and an empty day', async () => {
    const all = await get(foods().search({ pageSize: 100 }));
    expect(all.totalCount).toBe(26);

    const day = await get(diary().getDay(DAY));
    expect(day.meals.flatMap((meal) => meal.entries)).toEqual([]);
    expect(day.targets).toBeNull();
    expect((await failure(TestBed.inject(ProfileApi).get())).status).toBe(404);
    expect(TestBed.inject(Notifications).notices()).toEqual([]);
  });

  it('finds foods without accents, and sorts them the Hungarian way', async () => {
    expect((await food('tojas')).name).toBe('Tojás (egész, nyers)');

    const names = (await get(foods().search({ category: 'zöldség' }))).items.map((f) => f.name);
    expect(names).toEqual(['Brokkoli', 'Burgonya (nyers)', 'Paradicsom', 'Uborka', 'Vöröshagyma']);
  });

  it('logs by serving and by grams, and still has it after a restart', async () => {
    const egg = await food('tojás');
    const medium = egg.servingSizes.find((serving) => serving.isDefault)!;

    await log({ foodItemId: egg.id, servingSizeId: medium.id, servingCount: 2 });
    await log({
      foodItemId: (await food('zabpehely')).id,
      quantityGrams: 50,
      mealType: 'Breakfast',
    });
    restart();

    const day = await get(diary().getDay(DAY));
    const [breakfast, lunch] = day.meals;

    expect(breakfast.entries[0]).toMatchObject({ name: 'Zabpehely', quantityGrams: 50 });
    expect(lunch.entries[0]).toMatchObject({
      quantityGrams: 116,
      servingCount: 2,
      servingName: 'M',
      servingUnit: 'Piece',
    });
    expect(lunch.totals.calories).toBe(165.88);
    expect(day.consumed.calories).toBe(355.38);
  });

  it('keeps every entry when several are saved at the same moment', async () => {
    const { id } = await food('alma');
    const request = { date: DAY, mealType: 'Snack' as const, foodItemId: id, quantityGrams: 100 };

    const saved = await get(forkJoin(Array.from({ length: 12 }, () => diary().create(request))));
    expect(new Set(saved.map((entry) => entry.id)).size).toBe(12);

    await get(forkJoin(saved.slice(0, 5).map((entry) => diary().delete(entry.id))));
    restart();

    expect((await get(diary().getDay(DAY))).meals[3].entries.length).toBe(7);
  });

  it('counts a planned entry only once it is ticked off', async () => {
    const entry = await log({
      foodItemId: (await food('banán')).id,
      quantityGrams: 100,
      isPlanned: true,
    });

    let day = await get(diary().getDay(DAY));
    expect([day.consumed.calories, day.planned.calories]).toEqual([0, 89]);

    await get(diary().setPlanned(entry.id, false));
    day = await get(diary().getDay(DAY));
    expect([day.consumed.calories, day.planned.calories]).toEqual([89, 0]);
  });

  it('counts down from the targets', async () => {
    await get(TestBed.inject(ProfileApi).save(PROFILE));
    await log({ foodItemId: (await food('csirkemell')).id, quantityGrams: 200 });

    const day = await get(diary().getDay(DAY));
    expect(day.targets).toMatchObject({ targetCalories: 1940, bmr: 1745 });
    expect(day.remaining).toMatchObject({ calories: 1700, proteinG: 105, carbsG: 200, fatG: 54.8 });
  });

  it('moves the profile to the latest weighing, and leaves older days as they were', async () => {
    await get(TestBed.inject(ProfileApi).save(PROFILE));
    await log({ foodItemId: (await food('alma')).id, quantityGrams: 100 });
    const before = (await get(diary().getDay(DAY))).targets!.bmr;

    const next = await get(
      diary().saveNeeds({ ...NEEDS, date: NEXT, weightKg: 78, neatKcal: 300 }),
    );
    expect(next.targets).toMatchObject({ bmr: 1725, tdee: 2025 });
    expect((await get(TestBed.inject(ProfileApi).get())).weightKg).toBe(78);

    // An earlier morning filled in afterwards is not the latest, so the profile stays.
    await get(diary().saveNeeds({ ...NEEDS, date: '2027-01-02', weightKg: 81 }));
    expect((await get(TestBed.inject(ProfileApi).get())).weightKg).toBe(78);

    expect((await get(diary().getDay(DAY))).targets!.bmr).toBe(before);
    expect((await get(diary().getDay(NEXT))).previousWeight).toEqual({
      date: '2027-01-02',
      kg: 81,
    });
  });

  it('copies a day in order, and only onto an empty one', async () => {
    for (const name of ['uborka', 'paradicsom', 'brokkoli'])
      await log({ foodItemId: (await food(name)).id, quantityGrams: 100 });

    const copied = await get(diary().copyDay(DAY, NEXT));
    expect(copied.meals[1].entries.map((entry) => entry.name)).toEqual([
      'Uborka',
      'Paradicsom',
      'Brokkoli',
    ]);

    expect((await failure(diary().copyDay(DAY, NEXT))).status).toBe(409);
    expect((await failure(diary().copyDay('2026-01-01', '2026-01-02'))).status).toBe(404);
  });

  it('works out a dish, logs a share of it, and then locks its ingredients', async () => {
    const request = await cook();
    const dish = await get(recipes().create(request));

    expect(dish.totalWeightGrams).toBe(1000);
    expect(dish.totalNutrients.calories).toBe(2160);
    expect(dish.nutrientsPerServing.calories).toBe(540);

    await get(recipes().update(dish.id, { ...request, servings: 5 }));
    await get(recipes().update(dish.id, request));

    const portion = await log({ recipeId: dish.id, servings: 1.5 });
    const weighed = await log({ recipeId: dish.id, quantityGrams: 250 });
    expect([portion.nutrients.calories, weighed.nutrients.calories]).toEqual([810, 540]);

    expect((await failure(recipes().update(dish.id, request))).status).toBe(409);
    expect((await get(recipes().search())).items[0].loggedInDiary).toBe(true);
  });

  it('will not delete a food a recipe needs, and keeps the diary when one does go', async () => {
    const dish = await get(recipes().create(await cook()));
    const chicken = dish.ingredients[0].foodItemId;
    await log({ foodItemId: chicken, quantityGrams: 100 });

    expect((await failure(foods().delete(chicken))).status).toBe(409);

    await get(recipes().delete(dish.id));
    await get(foods().delete(chicken));
    restart();

    const [entry] = (await get(diary().getDay(DAY))).meals[1].entries;
    expect(entry).toMatchObject({ foodItemId: null, nutrients: { calories: 120 } });
    expect((await get(foods().search({ search: 'csirkemell' }))).totalCount).toBe(0);
  });

  it('keeps a logged meal as it was when the food is edited', async () => {
    const apple = await food('alma');
    const [small, medium] = apple.servingSizes;
    await log({ foodItemId: apple.id, servingSizeId: medium.id, servingCount: 1 });

    const edited = await get(
      foods().update(apple.id, {
        ...apple,
        name: 'Alma (Jonagold)',
        nutrientsPer100g: { ...apple.nutrientsPer100g, calories: 60 },
        servingSizes: [
          small,
          { ...medium, name: 'közepes darab' },
          { ...small, id: null, name: 'pici' },
        ],
      }),
    );
    expect(edited.servingSizes.map((serving) => serving.name)).toEqual([
      'kicsi',
      'közepes darab',
      'pici',
    ]);

    const [entry] = (await get(diary().getDay(DAY))).meals[1].entries;
    expect(entry).toMatchObject({ name: 'Alma', servingName: 'közepes darab' });
    expect(entry.nutrients.calories).toBe(93.6);
  });

  it('manages categories', async () => {
    await get(foods().createCategory('Üdítő'));
    expect((await failure(foods().createCategory('üdítő'))).status).toBe(409);

    await get(foods().deleteCategory('Hús'));
    const categories = await get(foods().getCategories());

    expect(categories).toContainEqual({ name: 'Üdítő', foodCount: 0 });
    expect(categories.map((category) => category.name)).not.toContain('Hús');
    expect((await food('csirkemell')).category).toBeNull();
  });

  it('breaks planned dishes down into a shopping list', async () => {
    const dish = await get(recipes().create(await cook()));
    const rice = dish.ingredients[1].foodItemId;

    await log({ recipeId: dish.id, servings: 2, isPlanned: true });
    await log({ date: NEXT, foodItemId: rice, quantityGrams: 80, isPlanned: true });
    await log({ date: NEXT, foodItemId: rice, quantityGrams: 500 });

    const list = await get(TestBed.inject(ShoppingApi).getList([DAY, NEXT]));
    expect(list.items.find((item) => item.foodItemId === rice)).toMatchObject({
      grams: 280,
      dishes: ['Csirkés rizs'],
      onItsOwn: true,
    });

    await get(recipes().delete(dish.id));
    expect((await get(TestBed.inject(ShoppingApi).getList([DAY]))).unresolved).toEqual([
      'Csirkés rizs',
    ]);

    const days = await get(TestBed.inject(ShoppingApi).getDays(DAY, '2027-01-06'));
    expect(days.map((day) => day.entries.length)).toEqual([1, 2, 0]);
  });

  it('sums up a range of days, and remembers which ones are left out', async () => {
    const overview = TestBed.inject(OverviewApi);
    await get(TestBed.inject(ProfileApi).save(PROFILE));
    await log({ foodItemId: (await food('alma')).id, quantityGrams: 200 });
    await get(overview.setDayExcluded(NEXT, true));

    const days = await get(overview.getBalanceRange('2027-01-03', '2027-01-06'));
    expect(
      days.map((day) => [day.consumedCalories, day.entryCount, day.excludedFromTotals]),
    ).toEqual([
      [0, 0, false],
      [104, 1, false],
      [0, 0, true],
      [0, 0, false],
    ]);
    expect(days[0].tdee).toBe(1745);
  });

  it('refuses amounts that make no sense', async () => {
    const { id } = await food('alma');
    for (const quantityGrams of [0, -5, NaN, 1e9, undefined])
      expect(
        (
          await failure(
            diary().create({ date: DAY, mealType: 'Lunch', foodItemId: id, quantityGrams }),
          )
        ).status,
      ).toBe(400);
  });

  it('comes back after the phone has dropped the database connection', async () => {
    const { id } = await food('alma');
    const database = TestBed.inject(LocalDatabase) as unknown as {
      connection: Promise<IDBDatabase>;
    };
    (await database.connection).close();

    await log({ foodItemId: id, quantityGrams: 100 });
    restart();
    expect((await get(diary().getDay(DAY))).consumed.calories).toBe(52);
  });

  it('says so when saving fails, and does not show what was not saved', async () => {
    const { id } = await food('alma');
    const write = vi
      .spyOn(TestBed.inject(LocalDatabase), 'write')
      .mockRejectedValue(new DOMException('full', 'QuotaExceededError'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const request = { date: DAY, mealType: 'Lunch' as const, foodItemId: id, quantityGrams: 100 };
    expect((await failure(diary().create(request))).status).toBe(500);
    expect(TestBed.inject(Notifications).notices()[0].message).toContain('Megtelt');

    write.mockRestore();
    expect((await get(diary().getDay(DAY))).meals[1].entries).toEqual([]);
  });
});
