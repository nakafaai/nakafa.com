/**
 * The route templates whose pages the build prerenders as static assets. Their
 * loaders read the answers that the build keeps beside the pages, so a link to one
 * navigates in the browser and no Worker renders it. The sign-in page and the
 * try-out pages are here too: every reader gets the same static page, and the page
 * itself sends a signed-in reader on, or reads their attempt, in the browser.
 */
export const PRERENDERED_ROUTE_TEMPLATES = [
  "/$locale",
  "/$locale/$",
  "/$locale/articles",
  "/$locale/articles/$category",
  "/$locale/articles/$category/$slug",
  "/$locale/auth",
  "/$locale/compare/$slug",
  "/$locale/contributor",
  "/$locale/curricula",
  "/$locale/curricula/$curriculum/$",
  "/$locale/features/3d-labs",
  "/$locale/features/ai-tutor",
  "/$locale/features/curriculum",
  "/$locale/features/for-parents",
  "/$locale/features/practice",
  "/$locale/features/tryout",
  "/$locale/materials/$subject/$topic",
  "/$locale/materials/$subject/$topic/$",
  "/$locale/pricing",
  "/$locale/quran",
  "/$locale/quran/$surah",
  "/$locale/school",
  "/$locale/school/classroom",
  "/$locale/school/exams",
  "/$locale/school/insight",
  "/$locale/school/parents",
  "/$locale/school/pricing",
  "/$locale/school/reports",
  "/$locale/school/security",
  "/$locale/search",
  "/$locale/try-out",
  "/$locale/try-out/$country",
  "/$locale/try-out/$country/$exam/$group",
  "/$locale/try-out/$country/$exam/$group/$track",
  "/$locale/try-out/$country/$exam/$group/$track/$set",
  "/$locale/try-out/$country/$exam/$group/$track/$set/$section",
] as const;
