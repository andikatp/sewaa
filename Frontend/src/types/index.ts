export interface ApiSuccessResponse<T> {
  status: "success";
  message: string;
  data: T;
}

export interface ApiErrorResponse<E = unknown> {
  status: "error";
  message: string;
  errors?: E;
}

export type ApiResponse<T, E = unknown> =
  | ApiSuccessResponse<T>
  | ApiErrorResponse<E>;

export interface PaginationResponse {
    page: number,
    limit: number,
    total: number,
    totalPages: number,
}

