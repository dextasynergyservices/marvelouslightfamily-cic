/**
 * Safely parses a JSON response from `/api/admin/*`, returning `null` instead of
 * throwing a `SyntaxError` if the server returned an HTML/text error page.
 */
export async function readJsonSafe<T>(response: Response): Promise<T | null> {
	try {
		return (await response.json()) as T;
	} catch {
		return null;
	}
}
