import { MY_TIME_SLUGS } from './myTimeCatalog.js'
// New standalone learning games with stable pages in the arcade router.
export const EXTRA_ARCADE_PATHS = ['/adults/my-time', '/online-games/word-beacon', '/online-games/one-letter-lab', ...MY_TIME_SLUGS.map(slug => '/online-games/' + slug)]
