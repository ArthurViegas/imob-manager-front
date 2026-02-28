export interface PagedResult<T> {
  pageCount: number;
  rowCount: number;
  rows: T[];
}
