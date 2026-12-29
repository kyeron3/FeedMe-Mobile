/**
 * Shapes the pages work with, split by domain. The same ones the FeedMe server sends, so the two
 * apps can share pages. What is stored on the device is in core/store/records.ts.
 *
 * Import from './models' rather than from the individual files: everything here is type-only
 * and erased at compile time, so the barrel costs nothing at runtime and callers do not have to
 * know which domain a type happens to live in.
 */

export * from './common';
export * from './diary';
export * from './food';
export * from './profile';
export * from './recipe';
export * from './shopping';
