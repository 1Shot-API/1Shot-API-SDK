/**
 * Appends the defined (non-null, non-undefined) entries of `params` to `path` as a query string.
 * @internal
 */
export function withQuery(
  path: string,
  params: Record<string, string | number | boolean | null | undefined>
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      query.append(key, value.toString());
    }
  }
  const queryString = query.toString();
  return queryString ? `${path}?${queryString}` : path;
}
