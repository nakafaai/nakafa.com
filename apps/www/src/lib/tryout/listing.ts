import { Array as Arr, String as Str } from "effect";

/**
 * Whether a try-out page is a hub that holds no sets of its own: a country, which
 * opens its exams, or a group, which opens its tracks. Its path names one part after
 * the try-out namespace for a country and three for a group; a track names four.
 * Search does not list a hub: its head says `noindex,follow` and the sitemap
 * leaves it out, while the page and everything it shows stay.
 */
export function isTryoutHubPath(publicPath: string) {
  const parts = Arr.drop(Str.split(publicPath, "/"), 1);
  return parts.length === 1 || parts.length === 3;
}
