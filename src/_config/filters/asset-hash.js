import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');
const _assetHashCache = new Map();

// --- Asset Hashing ---
// Cache-busting filter for CSS and JS files. Generates an MD5 hash of
// the file contents and appends it as a query parameter. Results are
// cached to avoid repeated file reads during the build.
export const assetHash = assetPath => {
  if (_assetHashCache.has(assetPath)) return _assetHashCache.get(assetPath);
  try {
    const fullPath = path.join(ROOT_DIR, 'src', assetPath);
    if (fs.existsSync(fullPath)) {
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const hash = crypto.createHash('md5').update(fileContents).digest('hex').substring(0, 8);
      const result = `${assetPath}?v=${hash}`;
      _assetHashCache.set(assetPath, result);
      return result;
    }
  } catch (error) {
    console.warn(`Could not generate hash for ${assetPath}:`, error.message);
  }
  return assetPath;
};
