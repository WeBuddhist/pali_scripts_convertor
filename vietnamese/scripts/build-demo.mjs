#!/usr/bin/env node
// A deliberately small bundler for this project's three controlled ESM modules.
// It supports named declarations, named imports, namespace imports and re-exports.
// Unknown import/export forms fail the build rather than silently dropping code.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const modules = [
  { name: 'pali', path: 'src/pali.js' },
  { name: 'profiles', path: 'src/profiles.js' },
  { name: 'index', path: 'src/index.js' },
];
const moduleNames = new Map(modules.map((module) => [resolve(projectRoot, module.path), module.name]));

function namesInList(list) {
  return list.split(',').map((item) => item.trim()).filter(Boolean).map((item) => {
    const match = item.match(/^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/);
    if (!match) throw new Error(`Unsupported named binding: ${item}`);
    return { original: match[1], alias: match[2] ?? match[1] };
  });
}

async function bundleModule(module) {
  const absolutePath = resolve(projectRoot, module.path);
  let source = await readFile(absolutePath, 'utf8');
  const exportBindings = new Map();
  const dependencyName = (specifier) => {
    const resolved = resolve(dirname(absolutePath), specifier);
    const name = moduleNames.get(resolved);
    if (!name) throw new Error(`${module.path}: unsupported dependency ${specifier}`);
    if (modules.findIndex((item) => item.name === name) >= modules.findIndex((item) => item.name === module.name)) {
      throw new Error(`${module.path}: dependency ${specifier} is not available in bundle order.`);
    }
    return `__modules.${name}`;
  };

  source = source.replace(/^import\s+([\s\S]*?)\s+from\s*(['"])([^'"]+)\2\s*;?[ \t]*$/gm, (_, bindings, quote, specifier) => {
    const dependency = dependencyName(specifier);
    const named = bindings.trim().match(/^\{([\s\S]*)\}$/);
    if (named) {
      const destructured = namesInList(named[1]).map(({ original, alias }) => original === alias ? original : `${original}: ${alias}`);
      return `const { ${destructured.join(', ')} } = ${dependency};`;
    }
    const namespace = bindings.trim().match(/^\*\s+as\s+([A-Za-z_$][\w$]*)$/);
    if (namespace) return `const ${namespace[1]} = ${dependency};`;
    throw new Error(`${module.path}: only named and namespace imports are supported.`);
  });

  let reexportIndex = 0;
  source = source.replace(/^export\s*\{([^}]+)\}(?:\s*from\s*(['"])([^'"]+)\2)?\s*;?[ \t]*$/gm, (_, bindings, quote, specifier) => {
    const names = namesInList(bindings);
    if (specifier) {
      const dependency = dependencyName(specifier);
      const identifier = `__reexport${reexportIndex++}`;
      for (const { original, alias } of names) exportBindings.set(alias, `${identifier}.${original}`);
      return `const ${identifier} = ${dependency};`;
    }
    for (const { original, alias } of names) exportBindings.set(alias, original);
    return '';
  });

  source = source.replace(/^export\s+((?:async\s+)?function\s*\*?\s+|class\s+|const\s+|let\s+|var\s+)([A-Za-z_$][\w$]*)/gm, (_, declaration, identifier) => {
    exportBindings.set(identifier, identifier);
    return `${declaration}${identifier}`;
  });
  if (/^\s*(?:import|export)\s/m.test(source)) {
    throw new Error(`${module.path}: an unsupported import/export form remains. Keep the browser modules to named ESM exports.`);
  }

  // Check the actual ESM namespace to detect a missed export, e.g. a multi-name
  // declaration. This executes only our own modules, never supplied Pāli input.
  const realNamespace = await import(pathToFileURL(absolutePath).href);
  const expected = Object.keys(realNamespace).sort();
  const actual = [...exportBindings.keys()].sort();
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    throw new Error(`${module.path}: bundle exports differ from ESM exports (${actual.join(', ')} vs ${expected.join(', ')}).`);
  }
  const entries = [...exportBindings].map(([name, value]) => `${JSON.stringify(name)}: ${value}`);
  return `__modules.${module.name} = (() => {\n${source}\nreturn Object.freeze({ ${entries.join(', ')} });\n})();`;
}

export async function buildDemoHtml() {
  const sections = [];
  for (const module of modules) sections.push(await bundleModule(module));
  const bundle = `const PaliVietnamese = (() => {\nconst __modules = Object.create(null);\n${sections.join('\n')}\nreturn __modules.index;\n})();`;
  new Script(bundle, { filename: 'pali-vietnamese-browser-bundle.js' });
  const template = await readFile(resolve(projectRoot, 'demo.template.html'), 'utf8');
  const marker = '/*__PALI_CONVERTER_BUNDLE__*/';
  if (template.split(marker).length !== 2) throw new Error('demo.template.html must contain exactly one bundle marker.');
  return template.replace(marker, () => bundle.replace(/<\/script/gi, '<\\/script'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = await buildDemoHtml();
  await writeFile(resolve(projectRoot, 'demo.html'), html, 'utf8');
  process.stdout.write('Built demo.html: self-contained, local, no network dependencies.\n');
}
