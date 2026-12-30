import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "./api-client";
import type { Provider } from "./api-types";

export const providersQuery = queryOptions({
  queryKey: ["providers"],
  queryFn: ({ signal }) => apiFetch<Provider[]>("/providers", { signal }),
});
