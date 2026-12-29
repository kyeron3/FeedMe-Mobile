import answers from '../../../testing/server-answers.json';
import { DayRecord } from '../store/records';
import { ageOn, Body, calculateTargets } from './nutrition-targets';
import { round } from './rounding';

/**
 * server-answers.json holds what NutritionCalculator.cs on the FeedMe server said for the same
 * random people and days. If the formula changes there, it has to be written out again.
 */
describe('calculateTargets', () => {
  it('gives the same answer as the FeedMe server', () => {
    expect(answers.targets.length).toBe(300);

    for (const { body, day, date, targets } of answers.targets)
      expect(
        calculateTargets(body as Body, (day ?? undefined) as DayRecord | undefined, date),
        JSON.stringify({ body, day, date }),
      ).toEqual(targets);
  });

  it('turns a year older on the birthday, and on 28 February for a leap day in a short year', () => {
    expect(ageOn('1990-05-10', '2027-05-09')).toBe(36);
    expect(ageOn('1990-05-10', '2027-05-10')).toBe(37);
    expect(ageOn('1988-02-29', '2027-02-27')).toBe(38);
    expect(ageOn('1988-02-29', '2027-02-28')).toBe(39);
    expect(ageOn('1988-02-29', '2028-02-28')).toBe(39);
  });
});

describe('round', () => {
  it('rounds the same way as the FeedMe server', () => {
    for (const [value, decimals, rounded, whole] of answers.roundings) {
      expect(round(value, decimals), `${value}`).toBe(rounded + 0);
      expect(round(value), `${value}`).toBe(whole + 0);
    }
  });
});
