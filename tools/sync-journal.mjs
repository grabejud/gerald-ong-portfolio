import { cp, rm } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const generated = path.join(root, 'dist', 'journal');
const checkedIn = path.join(root, 'journal');

// The generated directory is the source of truth for published posts.
// Replacing it also removes pages whose posts were returned to draft.
await rm(checkedIn, { recursive: true, force: true });
await cp(generated, checkedIn, { recursive: true });
console.log('Synced public Journal pages.');
