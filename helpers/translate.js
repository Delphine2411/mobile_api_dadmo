import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const localesDir = path.join(__dirname, '..', 'locales');

const languages = {};

// Load all JSON files once (sync ok at startup)
fs.readdirSync(localesDir).forEach(file => {
  if (file.endsWith('.json')) {
    const code = file.replace('.json', '');
    try {
      const content = fs.readFileSync(path.join(localesDir, file), 'utf8');
      languages[code] = JSON.parse(content);
    } catch (e) {
      console.error('Erreur chargement locale', file, e);
    }
  }
});

export function t(lang = 'fr', key) {
  lang = (lang || 'fr').toLowerCase();
  if (!languages[lang]) lang = 'fr';            // fallback langue
  return (languages[lang] && languages[lang][key]) || (languages['fr'] && languages['fr'][key]) || key;
}
