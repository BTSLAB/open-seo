/**
 * BTS RankWatch documentation. Original BTS docs, hosted on the BTS
 * tailnet next to the RankWatch instance. Single base so a future
 * public docs address is a one-line change.
 */
export const DOCS_BASE_URL =
  "https://vmi3825222.lionfish-banded.ts.net:8444";

export function docsUrl(path: string): string {
  return `${DOCS_BASE_URL}/${path.replace(/^\//, "")}`;
}
