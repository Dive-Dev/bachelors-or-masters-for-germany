import fs from 'node:fs';
import path from 'node:path';

const API_URL =
  'https://www2.daad.de/deutschland/studienangebote/international-programmes/api/solr/en/search.json';
const PAGE_SIZE = 200;

async function fetchPage(offset) {
  const url = `${API_URL}?degree[]=2&limit=${PAGE_SIZE}&offset=${offset}`;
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

function normalizeCourse(c) {
  const langs = Array.isArray(c.languages) && c.languages.length ? c.languages : ['English'];
  const tuition = c.tuitionFees || 'See university website';
  const beginning = c.beginning || 'Winter semester';
  return {
    id: `daad-${c.id}`,
    daadId: c.id,
    university: c.academy || 'German University',
    program: c.courseName || c.courseNameShort || 'Master Program',
    field: c.subject || 'General',
    city: c.city || 'Germany',
    language: langs.join(' / '),
    beginning,
    duration: c.programmeDuration || '4 semesters',
    tuition,
    isFree: tuition.toLowerCase().includes('no tuition'),
    deadlineText: c.applicationDeadline || 'Check university portal',
    isOnline: Boolean(c.isCompleteOnlinePossible || c.isElearning),
    portalUrl: c.link
      ? `https://www2.daad.de${c.link}`
      : `https://www2.daad.de/deutschland/studienangebote/international-programmes/en/detail/${c.id}/`,
  };
}

async function main() {
  console.log('Fetching DAAD International Programmes (Master degrees)...');
  const first = await fetchPage(0);
  const total = first.numResults || 0;
  console.log(`Total Master's programs reported by DAAD: ${total}`);

  const allRaw = [...(first.courses || [])];
  for (let offset = PAGE_SIZE; offset < total; offset += PAGE_SIZE) {
    await new Promise((r) => setTimeout(r, 250));
    const page = await fetchPage(offset);
    if (Array.isArray(page.courses)) {
      allRaw.push(...page.courses);
    }
    console.log(`Fetched ${Math.min(allRaw.length, total)} / ${total}`);
  }

  // Deduplicate by id
  const map = new Map();
  for (const item of allRaw) {
    if (item?.id && !map.has(item.id)) {
      map.set(item.id, normalizeCourse(item));
    }
  }

  const normalized = Array.from(map.values());
  const outDir = path.resolve(process.cwd(), 'public', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'daad_masters.json');

  fs.writeFileSync(
    outFile,
    JSON.stringify({
      syncedAt: new Date().toISOString(),
      total: normalized.length,
      courses: normalized,
    })
  );

  console.log(`Saved ${normalized.length} DAAD Master's programs to ${outFile}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
