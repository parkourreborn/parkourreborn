// Lets Vercel's CDN answer repeat visits, so most of them never reach
// Firestore or Wasans. After `seconds` one visitor still gets the old copy
// while a new one loads in the background.
export const cdnCache = (seconds: number, stale = 86400) => ({
  'cache-control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${stale}`,
});
