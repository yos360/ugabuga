// עוגה בוגה פרו (owner 16.12.2026): every paid thing on the site is called UGABUGA Pro, and the site says how much
// of it is free. SITE_PAGES = unique URLs in public/sitemap-full.xml + sitemap-static.xml (tests/pro.test.mjs keeps
// it honest); PRO_PAGES = the pages that carry a paid extra. Everything on those pages except the extra stays free.
export const PRO_PAGES = ['/iq-test', '/personality-test', '/tools/collage', '/tools/collage/heart', '/tools/collage/name', '/tools/collage/number', '/tools/collage/photo-in-text',
  '/courses/claude-website', '/courses/word', '/courses/slides', '/courses/canva', '/courses/python', '/excel', '/tools/photo-video', '/tools/memory-movie', '/tools/video-maker', '/brain-training', '/one-on-one']
export const SITE_PAGES = 12868
export const PRO_SHARE = PRO_PAGES.length / SITE_PAGES * 100
// Shown rounded up to one decimal place so it never undersells the paid part.
export const PRO_PCT = Math.ceil(PRO_SHARE * 10) / 10
export const FREE_PCT = Math.round((100 - PRO_PCT) * 10) / 10
