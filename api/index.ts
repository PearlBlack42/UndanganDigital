import 'dotenv/config';
import { createExpressApp } from '../src/server/app.js';

// Serverless entry point for Vercel Functions (/api/*).
// Never call app.listen() here; Vercel invokes the exported Express handler per request.
const app = createExpressApp();

export default app;
