// POST /api/tutor { act, … }: the private-lesson desk. All the rules are in src/tutor/server.js (the same file as on Thinkabara).
import { handle } from '../../src/tutor/server.js'
import { tutorSite } from '../../src/tutor/ug.js'
export const onRequest = ({ request, env }) => handle(env, tutorSite(env), request)
