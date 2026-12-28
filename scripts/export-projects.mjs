/* Exports the current public portfolio for reconciliation. No API or DB writes. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function load(relative, name) {
  const filename = path.join(root, relative);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const exports = {};
  vm.runInNewContext(output, {
    exports,
    require(specifier) {
      const target = path.resolve(path.dirname(filename), specifier);
      if (!target.startsWith(root + path.sep) || !target.endsWith('.json')) {
        throw new Error('Only local JSON imports are supported by this exporter.');
      }
      return JSON.parse(fs.readFileSync(target, 'utf8'));
    },
  }, { filename });
  return exports[name];
}
const definitions = [
  ['gran-escala', 'gran-scale', 'granScaleContent'],
  ['residencial', 'residential', 'residentialContent'],
  ['corporativo', 'corporate', 'corporateContent'],
];
const sections = definitions.map(([collection, directory, name]) => ({
  collection,
  content: load(`screens/projects/${directory}/content/${directory}-content.ts`, name),
}));
const overview = load('screens/projects/content/projects-content.ts', 'projectsContent');
const paths = new Set();
function collect(value) {
  if (typeof value === 'string' && value.startsWith('/projects/')) paths.add(value);
  else if (Array.isArray(value)) value.forEach(collect);
  else if (value && typeof value === 'object') Object.values(value).forEach(collect);
}
collect(sections);
collect(overview);
const missing = [...paths].filter((value) => !fs.existsSync(path.join(root, 'public', value)));
const summary = sections.map(({ collection, content }) => ({
  collection,
  projects: content.gallery.projects.length,
  galleryImages: content.gallery.projects.reduce((sum, item) => sum + item.images.length, 0),
}));
const directory = path.join(root, '.cache', 'handoff');
fs.mkdirSync(directory, { recursive: true });
fs.writeFileSync(path.join(directory, 'projects-source.json'), JSON.stringify({
  version: 1, overview, sections, summary, uniqueReferencedFiles: paths.size, missing,
}, null, 2) + '\n');
console.log(JSON.stringify({ summary, uniqueReferencedFiles: paths.size, missing,
  output: '.cache/handoff/projects-source.json' }, null, 2));
if (missing.length) process.exitCode = 1;
