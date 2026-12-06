// Builds voice-agent/knowledge/homes.md from the website's own house data (src/data/houses.ts),
// so the phone assistant quotes exactly the prices and sizes the website shows.
//
// Run it on its own after changing a price:   node voice-agent/scripts/build-knowledge.mjs
// The set-up script runs it automatically before every push.

import { createRequire } from 'node:module';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const HOMES_PATH = join(root, 'voice-agent/knowledge/homes.md');

async function loadHouses() {
  // esbuild ships with the site's Vite toolchain; it turns the TypeScript data file into plain JS.
  const { build } = createRequire(join(root, 'package.json'))('esbuild');
  const dir = await mkdtemp(join(tmpdir(), 'prefab-houses-'));
  const outfile = join(dir, 'houses.mjs');
  try {
    await build({ entryPoints: [join(root, 'src/data/houses.ts')], bundle: true, format: 'esm', outfile, logLevel: 'silent' });
    const { houseData } = await import(pathToFileURL(outfile).href);
    return houseData;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const gbp = (n) => `£${Number(n).toLocaleString('en-GB')}`;
const sentence = (s) => String(s).trim().replace(/\.$/, '');
const titleCase = (s) => String(s).toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase());

// Range order and the one-line description callers hear first.
const RANGES = [
  { key: 'NORDY', title: 'Nordy range', intro: 'Compact Scandinavian-style homes, from studios to a three or four bedroom family home.' },
  { key: 'SKANDY', title: 'Skandy range', intro: 'Energy-efficient SIP homes with covered terraces, from one to four or five bedrooms.' },
  { key: 'MODERN', title: 'Modern range', intro: 'Contemporary homes with large glazing. Internal finishes and internal doors are included in this range.' },
  { key: 'MODULAR', title: 'Modular Home range', intro: 'Larger family homes built with the modular system, single-storey and two-storey. These are also the starting point for a custom design.' },
  { key: 'OTHER', title: 'Other models', intro: 'Bungalow, Smart and Modern-B models.' },
];

function rangeOf(house) {
  const name = house.name.toUpperCase();
  if (name.startsWith('NORDY')) return 'NORDY';
  if (name.startsWith('SKANDY')) return 'SKANDY';
  if (name.startsWith('MODERN ')) return 'MODERN';
  if (name.startsWith('MODULAR')) return 'MODULAR';
  return 'OTHER';
}

// "MODULAR HOME X20a" -> "Modular Home X20a": range words in title case, model codes untouched.
const displayName = (name) =>
  name
    .split(' ')
    .map((word) => (/\d/.test(word) ? word : titleCase(word)))
    .join(' ');

const count = (value, word) => `${value} ${word}${String(value).trim() === '1' ? '' : 's'}`;

function describe(house, sharedDescriptions) {
  const d = house.dimensions ?? {};
  const facts = [];
  const layout = titleCase(house.type).replace(/s$/, '');
  if (d.bedrooms) facts.push(/studio/i.test(d.bedrooms) ? 'studio' : count(d.bedrooms, 'bedroom'));
  else if (layout) facts.push(layout.toLowerCase());
  if (d.bathrooms && !/not specified/i.test(String(d.bathrooms))) facts.push(count(d.bathrooms, 'bathroom'));
  if (d.bedrooms && !/bedroom|studio|compact/i.test(house.type)) facts.push(layout.toLowerCase());
  facts.push(`${house.squareMeters} m² total (${house.squareFeet} sq ft)`);
  if (house.livingArea && house.coveredTerrace) {
    facts.push(`of which ${house.livingArea.meters} m² living area and ${house.coveredTerrace.meters} m² covered terrace`);
  }
  if (d.overallSize) facts.push(`overall size ${d.overallSize.replace(/^.*\(|\)$/g, '')}`);
  const lines = [`- ${displayName(house.name)}: ${facts.join(', ')}. Guide price ${gbp(house.price)}.`];
  // A description shared by a whole range says nothing about this model, so it is left out.
  if (house.description && !sharedDescriptions.has(house.description)) lines.push(`  ${sentence(house.description)}.`);
  return lines.join('\n');
}

export async function buildHomes() {
  const houses = await loadHouses();
  const seen = new Map();
  for (const h of houses) if (h.description) seen.set(h.description, (seen.get(h.description) ?? 0) + 1);
  const sharedDescriptions = new Set([...seen].filter(([, n]) => n > 1).map(([text]) => text));
  const out = [
    '# Homes and guide prices',
    '',
    'Generated from the website data. Do not edit by hand: run `node voice-agent/scripts/build-knowledge.mjs`.',
    '',
    `There are ${houses.length} models. Every price below is the guide price shown on the website for that model. Read "Prices and what they cover" in the company knowledge before quoting any of them.`,
    '',
  ];
  for (const range of RANGES) {
    const models = houses.filter((h) => rangeOf(h) === range.key).sort((a, b) => a.price - b.price);
    if (models.length === 0) continue;
    const prices = models.map((h) => h.price);
    out.push(`## ${range.title}`, '', `${range.intro} ${models.length} models, guide prices from ${gbp(Math.min(...prices))} to ${gbp(Math.max(...prices))}.`, '');
    out.push(...models.map((h) => describe(h, sharedDescriptions)), '');
  }
  const text = out.join('\n');
  await writeFile(HOMES_PATH, text);
  return { text, count: houses.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { text, count } = await buildHomes();
  console.log(`Wrote ${count} models to voice-agent/knowledge/homes.md (${text.length.toLocaleString()} characters).`);
}
