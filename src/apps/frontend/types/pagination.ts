import { JsonObject } from 'frontend/types/common-types';

export class PaginationParams {
  page: number;
  size: number;

  constructor(json: JsonObject) {
    this.page = (json.page as number) ?? 1;
    this.size = (json.size as number) ?? 10;
  }
}

export class PaginationResult<T> {
  items: T[];
  paginationParams: PaginationParams;
  totalCount: number;
  totalPages: number;

  constructor(
    items: T[],
    paginationParams: PaginationParams,
    totalCount: number,
    totalPages: number,
  ) {
    this.items = items;
    this.paginationParams = paginationParams;
    this.totalCount = totalCount;
    this.totalPages = totalPages;
  }

  static fromJson<U>(
    json: JsonObject,
    itemFactory: (item: JsonObject) => U,
  ): PaginationResult<U> {
    const itemsJson = (json.items as JsonObject[]) || [];
    const items = itemsJson.map((j) => itemFactory(j));
    const pagination = new PaginationParams(
      (json.pagination_params as JsonObject) || ({ page: 1, size: 10 } as JsonObject),
    );
    const totalCount = (json.total_count as number) ?? items.length;
    const totalPages = (json.total_pages as number) ?? 1;
    return new PaginationResult<U>(items, pagination, totalCount, totalPages);
  }
}

