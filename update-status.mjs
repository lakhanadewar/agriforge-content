#!/usr/bin/env node
// Regenerates status.json (served at the site root) from the XML timestamp files.
// Usage: node update-status.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoDir = path.dirname(fileURLToPath(import.meta.url));

const APP_NAME = 'AgriForge';
const FALLBACK_VERSION = '1.0.0';

function readAppVersion() {
  // Prefer the Android app's build.gradle when the Project repo sits next to this one.
  const gradle = path.resolve(repoDir, '..', 'Project', 'app', 'build.gradle');
  try {
    const text = fs.readFileSync(gradle, 'utf8');
    const m = text.match(/versionName\s+"([^"]+)"/);
    if (m) return m[1];
  } catch {
    // not available (e.g. CI) - use fallback
  }
  return FALLBACK_VERSION;
}

export function updateStatus() {
  const xmlDir = path.join(repoDir, 'xml');
  const timestamps = {};
  let lastUpdated = null;

  if (fs.existsSync(xmlDir)) {
    for (const file of fs.readdirSync(xmlDir).filter((f) => f.endsWith('timestamp.txt'))) {
      const key = file.replace(/timestamp\.txt$/, '');
      const value = fs.readFileSync(path.join(xmlDir, file), 'utf8').trim();
      timestamps[key] = value;
      if (!lastUpdated || value > lastUpdated) lastUpdated = value;
    }
  }

  const status = {
    status: 'OK',
    name: APP_NAME,
    version: readAppVersion(),
    lastUpdated: lastUpdated || new Date().toISOString().replace('T', ' ').slice(0, 19),
    timestamps,
  };

  const out = path.join(repoDir, 'status.json');
  fs.writeFileSync(out, JSON.stringify(status, null, 2) + '\n', 'utf8');
  console.log(`status.json -> status=${status.status} version=${status.version} lastUpdated=${status.lastUpdated}`);
  return status;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  updateStatus();
}
