import fs from 'fs';
import path from 'path';

function scan(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      scan(full);
    } else if (e.name.endsWith('.tsx')) {
      const code = fs.readFileSync(full, 'utf8');
      if (
        code.includes('className="flex ') ||
        code.includes('className="grid ') ||
        code.includes('className="bg-') ||
        code.includes('className="text-gray-')
      ) {
        console.log('Tailwind classes detected in:', full);
      }
    }
  }
}

scan('apps/admin-web/src');
console.log('Scan finished.');
