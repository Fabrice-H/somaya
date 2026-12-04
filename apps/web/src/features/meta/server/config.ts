import "server-only";

export function getMetaAccessToken(): string | null {
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  return token ? token : null;
}
