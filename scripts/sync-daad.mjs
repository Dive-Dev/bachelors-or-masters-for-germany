import fs from 'node:fs';
import path from 'node:path';

const API_URL =
  'https://www2.daad.de/deutschland/studienangebote/international-programmes/api/solr/en/search.json';
const PAGE_SIZE = 200;

const DEGREE_LABELS = {
  1: "Bachelor's",
  2: "Master's",
  3: 'PhD / Doctorate',
  4: 'Cross-disciplinary',
  5: 'Preparatory Course',
  6: 'Language / Short Course',
  7: 'Non-degree',
  8: 'Summer / Short Course',
  10: 'Certificate / Other',
};

async function fetchPage(offset) {
  const url = `${API_URL}?sort=4&limit=${PAGE_SIZE}&offset=${offset}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'GermanyMastersPlanner/1.0 (Educational Student Tool)',
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`DAAD API returned ${res.status} at offset ${offset}`);
  }
  return res.json();
}

function cleanText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|li|div|h\d)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&lsquo;|&rsquo;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&auml;/g, 'ä')
    .replace(/&Auml;/g, 'Ä')
    .replace(/&ouml;/g, 'ö')
    .replace(/&Ouml;/g, 'Ö')
    .replace(/&uuml;/g, 'ü')
    .replace(/&Uuml;/g, 'Ü')
    .replace(/&szlig;/g, 'ß')
    .replace(/&euro;/gi, '€')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCourse(c) {
  const langs = Array.isArray(c.languages) && c.languages.length ? c.languages : ['English'];
  const tuition = cleanText(c.tuitionFees) || cleanText(c.costString) || 'See university website';
  const beginning = cleanText(c.beginning) || 'See DAAD';
  const degreeType = DEGREE_LABELS[c.courseType] || "Master's / Other";
  return {
    id: `daad-${c.id}`,
    daadId: c.id,
    degreeType,
    university: cleanText(c.academy) || 'German University',
    program: cleanText(c.courseName || c.courseNameShort) || 'Program',
    field: cleanText(c.subject) || 'General',
    city: cleanText(c.city) || 'Germany',
    language: langs.map(cleanText).filter(Boolean).join(' / ') || 'English',
    beginning,
    duration: cleanText(c.programmeDuration) || 'See DAAD',
    tuition,
    isFree: tuition.toLowerCase().includes('no tuition'),
    deadlineText: cleanText(c.applicationDeadline) || 'Check university portal',
    isOnline: Boolean(c.isCompleteOnlinePossible || c.isElearning),
    portalUrl: c.link
      ? `https://www2.daad.de${c.link}`
      : `https://www2.daad.de/deutschland/studienangebote/international-programmes/en/detail/${c.id}/`,
  };
}

async function main() {
  console.log('Fetching ALL DAAD International Programmes...');
  const first = await fetchPage(0);
  const total = first.numResults || 0;
  console.log(`Total programs reported by DAAD: ${total}`);

  const allRaw = [...(first.courses || [])];
  for (let offset = PAGE_SIZE; offset < total; offset += PAGE_SIZE) {
    await new Promise((r) => setTimeout(r, 200));
    const page = await fetchPage(offset);
    if (Array.isArray(page.courses)) {
      allRaw.push(...page.courses);
    }
    console.log(`Fetched ${Math.min(allRaw.length, total)} / ${total}`);
  }

  const map = new Map();
  for (const item of allRaw) {
    if (item?.id && !map.has(item.id)) {
      map.set(item.id, normalizeCourse(item));
    }
  }

  const normalized = Array.from(map.values());
  const outDir = path.resolve(process.cwd(), 'public', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'daad_all.json');

  fs.writeFileSync(
    outFile,
    JSON.stringify({
      syncedAt: new Date().toISOString(),
      total: normalized.length,
      courses: normalized,
    })
  );

  console.log(`Saved ${normalized.length} DAAD programs to ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
