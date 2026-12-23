// Source card: a box slides up, the checkbox ticks, and the source domain types in.
import { P, el } from '../../engine/runtime.js';
export default {
  id: 'source-card', duration: 4, alpha: true,
  defaults: { label: 'OFFICIAL SOURCE', domain: 'example.gov/notice', seed: 6 },
  build(ctx) {
    const { C, F, root, P: p, kit } = ctx;
    const sb = kit.sourceBox(ctx, root, { s: 0.2, y: 1230, label: p.label, domain: p.domain });
    return (t) => { sb(t); };
  },
};
