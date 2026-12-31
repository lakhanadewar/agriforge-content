#!/usr/bin/env node
// Sync content from the local PHP admin panel (Laravel backend) into this repo.
//
// Usage:
//   node sync-content.mjs --base=https://content.example.com [--push]
//   PROD_BASE=https://content.example.com node sync-content.mjs --push
//
// What it does:
//   1. Copies xml/*.xml and media-uploader/* from the backend's public/ folder.
//   2. Rewrites every ".../media-uploader/<file>" URL in the XML to <base>/media-uploader/<file>
//      (the admin panel inserts http://localhost:8000/... URLs when editing locally).
//   3. Bumps xml/<name>timestamp.txt for every XML whose content changed.
//   4. With --push: commits and pushes to origin/main (Vercel auto-deploys from there).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { updateStatus } from './update-status.mjs';

const repoDir = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const push = args.includes('--push');
const baseArg = args.find((a) => a.startsWith('--base='));
const base = (baseArg ? baseArg.slice('--base='.length) : process.env.PROD_BASE || '').replace(/\/+$/, '');
const backendPublic = process.env.BACKEND_PUBLIC || path.resolve(repoDir, '..', 'Project', 'backend', 'public');

if (!base) {
  console.error('Missing production base URL. Pass --base=https://your-domain or set PROD_BASE.');
  process.exit(1);
}
if (!fs.existsSync(path.join(backendPublic, 'xml'))) {
  console.error(`Backend public/xml not found at: ${backendPublic}`);
  process.exit(1);
}

const xmlSrc = path.join(backendPublic, 'xml');
const mediaSrc = path.join(backendPublic, 'media-uploader');
const xmlDst = path.join(repoDir, 'xml');
const mediaDst = path.join(repoDir, 'media-uploader');
fs.mkdirSync(xmlDst, { recursive: true });
fs.mkdirSync(mediaDst, { recursive: true });

const urlRe = /https?:\/\/[^"'\s<>]+\/media-uploader\//g;
const now = new Date().toISOString().replace('T', ' ').slice(0, 19); // yyyy-MM-dd HH:mm:ss UTC
const changed = [];

for (const file of fs.readdirSync(xmlSrc).filter((f) => f.endsWith('.xml'))) {
  const src = path.join(xmlSrc, file);
  const dst = path.join(xmlDst, file);
  const before = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null;
  const after = fs.readFileSync(src, 'utf8').replace(urlRe, `${base}/media-uploader/`);
  if (before !== after) {
    fs.writeFileSync(dst, after, 'utf8');
    const stamp = path.join(xmlDst, file.replace(/\.xml$/, 'timestamp.txt'));
    fs.writeFileSync(stamp, now, 'utf8');
    changed.push(file);
    console.log(`updated xml/${file} (+ timestamp ${now})`);
  }
}

let mediaCopied = 0;
if (fs.existsSync(mediaSrc)) {
  for (const file of fs.readdirSync(mediaSrc)) {
    const src = path.join(mediaSrc, file);
    if (!fs.statSync(src).isFile()) continue;
    const dst = path.join(mediaDst, file);
    const same = fs.existsSync(dst) && fs.readFileSync(src).equals(fs.readFileSync(dst));
    if (!same) {
      fs.copyFileSync(src, dst);
      mediaCopied++;
      console.log(`copied media-uploader/${file}`);
    }
  }
}

// Keep the root status.json in sync with the newest XML timestamp.
updateStatus();

if (!changed.length && !mediaCopied) {
  console.log('Nothing changed.');
  process.exit(0);
}

if (!push) {
  console.log('Done (not pushed). Re-run with --push to commit and push.');
  process.exit(0);
}

const git = (...a) => execFileSync('git', a, { cwd: repoDir, stdio: 'inherit' });
git('add', 'xml', 'media-uploader', 'status.json');
git('commit', '-m', `content: sync from local admin panel (${now})`);
git('push', 'origin', 'main');
console.log('Pushed. Vercel will deploy automatically.');
