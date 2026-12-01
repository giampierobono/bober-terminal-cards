import { defineDashboardStrategy } from 'bober-core/strategy/dashboard';

import { DOCS_URL } from '../shared/docs';
import { TERMINAL_COPY } from './copy';

/** `custom:bober-terminal`: a dashboard of one Home view plus one view per area (and Other). */
defineDashboardStrategy({
  type: 'bober-terminal',
  cardPrefix: 'bober-terminal',
  docsUrl: DOCS_URL,
  name: 'Bober Terminal',
  description: 'Terminal-style dashboard generated from your areas and devices',
  copy: TERMINAL_COPY,
  // Every header card of the generated views runs the terminal's view-wide sweep.
  headerExtras: { sweep: true },
});
