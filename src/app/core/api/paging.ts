import { PagedResult } from './models';

/** One page of a list that is already filtered and in order. */
export function paginate<T, R>(
  source: readonly T[],
  page: number | undefined,
  pageSize: number | undefined,
  map: (item: T) => R,
): PagedResult<R> {
  const current = Math.max(1, page ?? 1);
  const size = Math.min(100, Math.max(1, pageSize ?? 20));

  return {
    items: source.slice((current - 1) * size, current * size).map(map),
    page: current,
    pageSize: size,
    totalCount: source.length,
    totalPages: Math.ceil(source.length / size),
  };
}
