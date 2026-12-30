import dotenv from 'dotenv';

// Load `.env.local` before `.env` (first value wins). This module must be
// imported before any module that reads `process.env` at evaluation time
// (e.g. `src/_data/site.js`).
dotenv.config({path: ['.env.local', '.env']});
