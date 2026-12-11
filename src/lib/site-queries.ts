import { queryOptions } from "@tanstack/react-query";

import { getSiteContent } from "./site.functions";

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 30_000,
});
