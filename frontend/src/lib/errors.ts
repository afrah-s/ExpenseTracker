/** The API replies { success:false, error:{ code, message } } — read that shape, with sensible fallbacks. */
export function apiErrorMessage(e: unknown, fallback: string): string {
  const data = (e as any)?.response?.data;
  return data?.error?.message || data?.message || fallback;
}
export const apiErrorCode = (e: unknown): string | undefined => (e as any)?.response?.data?.error?.code;
