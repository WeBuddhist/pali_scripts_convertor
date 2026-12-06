// Integration checks for the bundled UI using a deliberately small DOM adapter.
// Built-in Node modules only: no browser installation or network access needed.
// These tests do NOT verify CSS layout, screen readers or actual browser behavior.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { buildDemoHtml } from '../scripts/build-demo.mjs';
import { convertPaliToVietnamese } from '../src/index.js';

// Build in memory so npm test exercises the current sources and template,
// without modifying the separately distributed demo.html artifact.
const html = await buildDemoHtml();
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);

function createHarness() {
  const createdTags = [];
  const downloads = [];
  const blobs = new Map();
  const timers = new Map();
  let nextTimer = 0;
  let externalRequests = 0;

  class Element {
    constructor(tagName, id = '') {
      this.tagName = tagName;
      this.id = id;
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.className = '';
      this.children = [];
      this.listeners = new Map();
      this.parent = null;
      this._text = '';
      this.classList = {
        toggle: (name, force) => {
          const classes = new Set(this.className.split(/\s+/).filter(Boolean));
          if (force ?? !classes.has(name)) classes.add(name);
          else classes.delete(name);
          this.className = [...classes].join(' ');
        },
        add: (name) => this.classList.toggle(name, true),
      };
    }

    set textContent(value) {
      this._text = String(value ?? '');
      this.children = [];
    }

    get textContent() {
      return this._text + this.children.map((node) => typeof node === 'string' ? node : node.textContent).join('');
    }

    set innerHTML(value) {
      throw new Error('UI must never assign untrusted content through innerHTML.');
    }

    append(...nodes) {
      for (const node of nodes) {
        if (node && typeof node === 'object') node.parent = this;
        this.children.push(node);
      }
    }

    replaceChildren(...nodes) {
      this._text = '';
      this.children = [];
      this.append(...nodes);
    }

    addEventListener(name, listener) {
      this.listeners.set(name, listener);
    }

    fire(name) {
      this.listeners.get(name)?.();
    }

    click() {
      if (this.disabled) return;
      if (this.tagName === 'a') downloads.push({ href: this.href, name: this.download });
      this.fire('click');
    }

    remove() {
      if (this.parent) this.parent.children = this.parent.children.filter((node) => node !== this);
      this.parent = null;
    }
  }

  const elements = new Map([...html.matchAll(/id="([^"]+)"/g)].map((match) => [match[1], new Element('element', match[1])]));
  const get = (id) => {
    assert.ok(elements.has(id), `Expected UI element ${id}`);
    return elements.get(id);
  };
  get('source').value = html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)[1];
  get('separator').value = '-';
  get('niggahita').value = 'profile';
  get('assimilation').checked = true;
  get('labial-v').value = 'v';
  const document = {
    getElementById: get,
    createElement: (tagName) => {
      createdTags.push(tagName);
      return new Element(tagName);
    },
    createTextNode: (text) => {
      const node = new Element('#text');
      node.textContent = text;
      return node;
    },
    body: new Element('body'),
  };
  const context = {
    document,
    Blob,
    URL: {
      createObjectURL: (blob) => {
        const url = `blob:test-${blobs.size}`;
        blobs.set(url, blob);
        return url;
      },
      revokeObjectURL: (url) => blobs.delete(url),
    },
    setTimeout: (callback) => {
      const id = ++nextTimer;
      timers.set(id, callback);
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    fetch: () => {
      externalRequests += 1;
      throw new Error('The standalone demo must not make network requests.');
    },
  };
  assert.equal(scripts.length, 1);
  vm.runInNewContext(scripts[0], context, { filename: 'demo.html inline script' });

  return {
    get,
    createdTags,
    externalRequests: () => externalRequests,
    change: (id, value) => {
      get(id).value = value;
      get(id).fire('change');
    },
    check: (id, checked) => {
      get(id).checked = checked;
      get(id).fire('change');
    },
    setSource: (text) => {
      get('source').value = text;
      get('convert').click();
    },
    details: () => JSON.parse(get('record-details').textContent),
    flushTimers: () => {
      const callbacks = [...timers.values()];
      timers.clear();
      for (const callback of callbacks) callback();
    },
    exportRecord: async () => {
      get('download').click();
      const download = downloads.at(-1);
      assert.ok(download, 'JSON export should initiate a local download');
      assert.match(download.name, /^pali-reading-.*\.json$/);
      return JSON.parse(await blobs.get(download.href).text());
    },
  };
}

test('standalone demo has no external script, stylesheet or embedded resource dependency', () => {
  assert.equal(scripts.length, 1);
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  assert.doesNotMatch(html, /<link\b[^>]*\bhref=/i);
  assert.doesNotMatch(html, /<(?:img|iframe)\b[^>]*\bsrc=/i);
  assert.doesNotMatch(html, /@import\s/i);
  assert.doesNotMatch(scripts[0], /\.innerHTML\s*=|insertAdjacentHTML|document\.write\s*\(/);
});

test('demo initially converts through the current API and labels the result unreviewed', () => {
  const ui = createHarness();
  const expected = convertPaliToVietnamese(ui.get('source').value);
  assert.equal(ui.get('output').textContent, expected.phoneticText);
  assert.equal(ui.get('status').textContent, 'Converted · unreviewed');
  assert.equal(ui.details().reviewStatus, 'unreviewed');
  assert.equal(ui.externalRequests(), 0);
});

test('demo profile selection reaches the conversion configuration', () => {
  const ui = createHarness();
  ui.change('profile', 'vi-chant');
  assert.equal(ui.details().profile, 'vi-chant');
  const expected = convertPaliToVietnamese(ui.get('source').value, { profile: 'vi-chant' });
  assert.equal(ui.get('output').textContent, expected.phoneticText);
});

test('demo refuge example preserves three source and output lines', () => {
  const ui = createHarness();
  ui.get('refuge-example').click();
  assert.match(ui.get('source').value, /Saṅghaṃ/);
  assert.equal(ui.get('source').value.split('\n').length, 3);
  assert.equal(ui.get('output').textContent.split('\n').length, 3);
});

test('demo exposes explicit nasal settings without changing their default', () => {
  const ui = createHarness();
  assert.equal(ui.details().configuration.niggahita, 'profile');
  assert.equal(ui.details().configuration.assimilateNiggahita, true);
  ui.change('niggahita', 'm');
  ui.check('assimilation', false);
  assert.equal(ui.details().configuration.niggahita, 'm');
  assert.equal(ui.details().configuration.assimilateNiggahita, false);
});

test('demo exposes the traditional v glide without changing the default', () => {
  const ui = createHarness();
  assert.equal(ui.details().configuration.labialV, 'v');
  ui.change('labial-v', 'glide');
  assert.equal(ui.details().configuration.labialV, 'glide');
});

test('demo withholds a complete reading when strict conversion is rejected', async () => {
  const ui = createHarness();
  ui.setSource('Namo बुद्ध');
  assert.equal(ui.get('status').textContent, 'Source needs review');
  assert.ok(ui.get('issue-list').children.length > 0);
  const record = await ui.exportRecord();
  assert.equal(record.conversionStatus, 'rejected');
  assert.equal(record.phoneticText, null);
  assert.equal(record.sourceText, 'Namo बुद्ध');
});

test('demo marks partial preview explicitly and exports it as unreviewed', async () => {
  const ui = createHarness();
  ui.setSource('Namo बुद्ध');
  ui.check('preview', true);
  assert.equal(ui.get('status').textContent, 'Marked preview');
  const record = await ui.exportRecord();
  assert.equal(record.conversionStatus, 'partial');
  assert.equal(record.reviewStatus, 'unreviewed');
  assert.equal(ui.get('output').textContent, record.previewText);
});

test('demo JSON download retains the full source and selected settings', async () => {
  const ui = createHarness();
  ui.change('profile', 'vi-chant');
  ui.change('niggahita', 'm');
  ui.check('assimilation', false);
  const record = await ui.exportRecord();
  assert.equal(record.sourceText, ui.get('source').value);
  assert.equal(record.profile, 'vi-chant');
  assert.equal(record.configuration.niggahita, 'm');
  assert.equal(record.configuration.assimilateNiggahita, false);
  assert.ok(Array.isArray(record.alignment));
});

test('demo groups repeated issues for display while exporting every occurrence', async () => {
  const ui = createHarness();
  ui.setSource('Buddhaṃ Buddhaṃ Buddhaṃ.');
  const record = await ui.exportRecord();
  const keys = record.issues.map((issue) => JSON.stringify([issue.code, issue.severity, issue.message]));
  const uniqueKeys = new Set(keys);
  assert.ok(record.issues.length > uniqueKeys.size, 'Fixture should produce repeated review notes');
  assert.equal(ui.get('issue-list').children.length, uniqueKeys.size);
  assert.match(ui.get('issue-list').textContent, /3 occurrences/);
  for (const issue of record.issues) {
    assert.ok(!ui.get('issue-list').textContent.includes(issue.code), 'Technical issue codes stay in JSON');
  }
});

test('demo handles HTML-shaped source through text-only DOM operations', async () => {
  const ui = createHarness();
  const source = '<img src=x onerror="window.__unsafe=1">';
  ui.setSource(source);
  const record = await ui.exportRecord();
  assert.equal(record.sourceText, source);
  assert.ok(!ui.createdTags.includes('img'));
  assert.equal(ui.externalRequests(), 0);
});

test('demo recovers from unsupported input and handles an empty text box', () => {
  const ui = createHarness();
  ui.setSource('Namo बुद्ध');
  ui.get('homage-example').click();
  assert.equal(ui.get('status').textContent, 'Converted · unreviewed');
  ui.setSource('');
  assert.match(ui.get('output').textContent, /will appear/);
});

test('demo disables stale export while a typed edit is waiting to convert', async () => {
  const ui = createHarness();
  ui.get('source').value = 'Dhammaṃ';
  ui.get('source').fire('input');
  assert.equal(ui.get('download').disabled, true);
  ui.flushTimers();
  assert.equal(ui.get('download').disabled, false);
  assert.equal((await ui.exportRecord()).sourceText, 'Dhammaṃ');
});
