// Read-only relationships in an existing IBR web session. No profile or page text is read from disk.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const kinds = {
  edge: ['action', 'side', 'tolerance'],
  pair: ['first', 'second', 'maxGap', 'layout'],
  hierarchy: ['title', 'heading', 'body', 'maxRatio'],
  support: ['summary'],
};

export function validate(checks) {
  if (!Array.isArray(checks) || !checks.length) throw Error('Expected a nonempty array of checks');
  const ids = new Set();
  for (const c of checks) {
    if (!Object.hasOwn(kinds, c.kind)) throw Error('Unknown check kind');
    const required = ['id', 'scope', 'kind', ...kinds[c.kind]];
    const keys = [...required, 'each', 'count'];
    if (Object.keys(c).some(k => !keys.includes(k))) throw Error('Unknown check field');
    if ('each' in c || 'count' in c) required.push('each', 'count');
    for (const k of required) {
      const valid = ['maxGap', 'tolerance', 'maxRatio'].includes(k)
        ? Number.isFinite(c[k]) && c[k] >= 0
        : k === 'count' ? Number.isSafeInteger(c[k]) && c[k] > 0
        : typeof c[k] === 'string' && c[k].trim();
      if (!valid) throw Error('Missing or invalid ' + k);
    }
    if (ids.has(c.id)) throw Error('Duplicate id');
    ids.add(c.id);
    if (c.kind === 'edge' && !['start','end'].includes(c.side)) throw Error('Invalid side');
    if (c.kind === 'pair' && !['inline','stack','either'].includes(c.layout)) throw Error('Invalid layout');
  }
}

// Serialized into session:eval. Contract values are data, never JavaScript fragments.
export function measure(checks) {
  const one = (root, selector) => {
    const found = root.querySelectorAll(selector);
    if (found.length !== 1) throw Error(selector + ' matched ' + found.length);
    return found[0];
  };
  function box(e) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || !e.checkVisibility({opacityProperty:true, visibilityProperty:true}))
      throw Error('Hidden or empty box');
    if (getComputedStyle(e).writingMode !== 'horizontal-tb') throw Error('Unsupported writing mode');
    return r;
  }
  const size = e => parseFloat(getComputedStyle(e).fontSize);
  function inspect(c, scope, row) {
    const r = box(row);
    const actual = {width:r.width, height:r.height};
    const result = ok => ({status:ok ? 'match' : 'review', actual});
    if (c.kind === 'edge') {
      const a = box(one(row, c.action));
      const left = (getComputedStyle(row).direction === 'ltr') === (c.side === 'start');
      actual.offset = left ? a.left - r.left : r.right - a.right;
      actual.actionWidth = a.width;
      return result(Math.abs(actual.offset) <= c.tolerance && a.left >= r.left - c.tolerance &&
        a.right <= r.right + c.tolerance);
    }
    if (c.kind === 'pair') {
      const a = box(one(row, c.first)), b = box(one(row, c.second));
      const dx = Math.max(b.left - a.right, a.left - b.right);
      const dy = Math.max(b.top - a.bottom, a.top - b.bottom);
      actual.layout = dx >= 0 && dy < 0 ? 'inline' : dy >= 0 && dx < 0 ? 'stack' :
        dx < 0 && dy < 0 ? 'overlap' : 'diagonal';
      actual.gap = Math.max(dx,dy);
      actual.firstLeft = a.left - r.left;
      actual.secondLeft = b.left - r.left;
      return result(['stack','inline'].includes(actual.layout) &&
        (c.layout === 'either' || actual.layout === c.layout) && actual.gap <= c.maxGap);
    }
    if (c.kind === 'support') {
      if (!row.querySelector(c.summary)) {
        actual.summaryPresent = false;
        return result(false);
      }
      const s = one(row, c.summary);
      actual.summaryHeight = box(s).height;
      actual.summaryPresent = Boolean(s.textContent.trim());
      actual.clipped = s.scrollHeight > s.clientHeight || s.scrollWidth > s.clientWidth;
      return result(actual.summaryPresent && !actual.clipped);
    }
    const t = one(scope,c.title), h = one(row,c.heading), b = one(row,c.body);
    [t,h,b].forEach(box);
    if (new Set([t,h,b]).size !== 3) throw Error('Duplicate type role');
    Object.assign(actual, {title:size(t),heading:size(h),body:size(b),
      headingWeight:Number(getComputedStyle(h).fontWeight),bodyWeight:Number(getComputedStyle(b).fontWeight)});
    actual.ratio = actual.heading / actual.body;
    return result(actual.title > actual.heading && actual.ratio >= 1 &&
      actual.ratio <= c.maxRatio && actual.headingWeight > actual.bodyWeight);
  }
  const results = checks.flatMap(c => {
    try {
      const scope = one(document,c.scope);
      box(scope);
      const rows = c.each ? [...scope.querySelectorAll(c.each)] : [scope];
      if (rows.length !== (c.count ?? 1)) throw Error('Found ' + rows.length + ' rows');
      return rows.map((row,index) => {
        const item = {id:c.id,row:index + 1};
        try { return {...item,...inspect(c,scope,row)}; }
        catch (e) { return {...item,status:'unmeasured',reason:e.message}; }
      });
    } catch (e) { return [{id:c.id,status:'unmeasured',reason:e.message}]; }
  });
  return {viewport:[innerWidth,innerHeight],results};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const [, , session, path] = process.argv;
    if (!/^live_[\w-]+$/.test(session) || !path) throw Error('Usage: node scripts/layout-check.mjs live_ID checks.json');
    const checks = JSON.parse(readFileSync(path,'utf8'));
    validate(checks);
    const cli = fileURLToPath(new URL('../dist/bin/ibr.js', import.meta.url));
    const expression = 'JSON.stringify((' + measure.toString() + ')(' + JSON.stringify(checks) + '))';
    const report = JSON.parse(execFileSync(process.execPath,[cli,'session:eval',session,expression],
      {encoding:'utf8',timeout:30000}));
    if (!report.results?.length) throw Error('Missing measurement evidence');
    console.log(JSON.stringify({...report,checks},null,2));
    if (report.results.some(r => r.status === 'unmeasured')) process.exitCode = 2;
    else if (report.results.some(r => r.status !== 'match')) process.exitCode = 1;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
