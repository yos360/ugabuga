// Only manually matched illustrations: do not infer an asset from a topic or ID.
export const signFallback = Object.freeze({
  'il-a-002':'106','il-a-004':'113','il-a-006':'121','il-a-007':'122','il-a-008':'127',
  'il-a-009':'130','il-a-010':'131','il-a-013':'138','il-a-014':'139','il-a-018':'146',
  'il-a-019':'152','il-a-025':'226','il-a-029':'306','il-a-034':'404','il-a-036':'413',
  'il-a-037':'416','il-a-038':'417','il-a-040':'427','il-a-042':'433',
});
export const scenes = Object.freeze({
  'il-b-037':'parking',
  'il-b-024':'turn-traffic',
  'il-c-034':'tire', 'il-c-035':'tire-worn', 'il-c-036':'tire', 'il-c-041':'tire-cracks', 'il-c-046':'tire',
  'il-c-039':'steering', 'il-c-043':'engine',
});
export function getTheoryVisual(question) {
  const sign = question.signId ?? signFallback[question.id];
  if (sign && /^[0-9A-Za-z_-]+$/.test(sign)) return { sign };
  const scene = scenes[question.id];
  return scene ? { scene } : null;
}
