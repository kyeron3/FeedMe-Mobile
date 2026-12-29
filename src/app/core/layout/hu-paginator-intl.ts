import { MatPaginatorIntl } from '@angular/material/paginator';

/**
 * Hungarian labels for the paginator. Material ships English strings and no locale files for
 * them, so unlike the date picker this one cannot be pointed at LOCALE_ID - the text has to be
 * provided by hand.
 *
 * Provide it on the component that paginates rather than in appConfig: a root provider would
 * pull @angular/material/paginator into the initial bundle, for the sake of a page that is
 * lazily loaded anyway.
 */
export function huPaginatorIntl(): MatPaginatorIntl {
  const intl = new MatPaginatorIntl();

  intl.itemsPerPageLabel = 'Oldalanként:';
  intl.nextPageLabel = 'Következő oldal';
  intl.previousPageLabel = 'Előző oldal';
  intl.firstPageLabel = 'Első oldal';
  intl.lastPageLabel = 'Utolsó oldal';

  intl.getRangeLabel = (page, pageSize, length) => {
    if (length === 0 || pageSize === 0) return `0 / ${length}`;

    const start = page * pageSize;
    // A stale page size can point past the end, which would otherwise read as "51-75 / 60".
    const end = Math.min(start + pageSize, length);

    return `${start + 1}–${end} / ${length}`;
  };

  return intl;
}
