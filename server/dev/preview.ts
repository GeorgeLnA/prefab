// The API on this computer with made-up calls and form submissions, for trying the admin panel
// before any server or account exists. Nothing leaves this machine; restarting it starts afresh.
//
//   cd server && npm run dev        then, in another terminal, from the project folder:
//   VITE_API_URL=http://localhost:8787 npm run dev
//
// and log in to /admin with the password printed below.

import { boot, seedSampleCalls, seedSampleSubmissions, LOCAL_ENV } from './harness.ts';
import { handle } from '../src/app.ts';
import { createNodeServer } from '../src/node-adapter.ts';

process.env.CORS_ORIGIN ??= '*';
const h = await boot();
await seedSampleCalls(h);
await seedSampleSubmissions(h);

const port = Number(process.env.PORT ?? 8787);
createNodeServer(handle).listen(port, () => {
  console.log(`Local Prefab API with sample calls and forms: http://localhost:${port}/api/health`);
  console.log(`Admin password for this local preview: ${process.env.ADMIN_PASSWORD ?? LOCAL_ENV.ADMIN_PASSWORD}`);
  console.log('Emails are not sent; they are printed here instead.');
});

// Show emails sent from here on (the sample data's own are skipped).
let shown = h.emails.length;
setInterval(() => {
  for (; shown < h.emails.length; shown += 1) console.log(`[email to ${h.emails[shown].to}] ${h.emails[shown].subject}`);
}, 1000);
