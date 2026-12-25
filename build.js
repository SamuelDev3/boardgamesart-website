/**
 * Lightweight zero-dependency blog index generator for Cloudflare Pages + Pages CMS.
 * Scans content/posts/*.md, parses YAML frontmatter, sorts newest-first, and writes posts.json.
 */

const fs = require('fs');
const path = require('path');

const POSTS_DIR = path.join(__dirname, 'content', 'posts');
const OUTPUT_FILE = path.join(__dirname, 'posts.json');

/**
 * Minimal YAML frontmatter parser supporting strings, quoted values,
 * multiline folded/literal blocks, dates, and comments.
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: normalized.trim() };
  }

  const yamlBlock = match[1];
  const body = match[2].trim();
  const data = {};
  const lines = yamlBlock.split('\n');

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kvMatch) {
      i += 1;
      continue;
    }

    const key = kvMatch[1].trim();
    let value = kvMatch[2].trim();

    // Handle YAML multiline block scalars (| or >)
    if (value === '|' || value === '>' || value === '|-' || value === '>-') {
      const isFolded = value.startsWith('>');
      const blockLines = [];
      i += 1;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        blockLines.push(lines[i].replace(/^\s{2}/, ''));
        i += 1;
      }
      data[key] = (isFolded ? blockLines.join(' ').replace(/\s+/g, ' ') : blockLines.join('\n')).trim();
      continue;
    }

    // Strip matching surrounding single or double quotes
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      const quote = value[0];
      value = value.slice(1, -1);
      if (quote === '"') {
        value = value.replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, '\n');
      } else {
        value = value.replace(/''/g, "'");
      }
    }

    data[key] = value;
    i += 1;
  }

  return { data, body };
}

function createExcerpt(markdownBody, maxLength = 165) {
  const plain = markdownBody
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~`>#-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLength) return plain;
  return plain.slice(0, maxLength).replace(/\s+\S*$/, '') + '…';
}

function estimateReadingTime(markdownBody) {
  const words = markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>~[\]()-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function buildPostsIndex() {
  if (!fs.existsSync(POSTS_DIR)) {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
  }

  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.toLowerCase().endsWith('.md'))
    .sort();

  const posts = files.map((filename) => {
    const filePath = path.join(POSTS_DIR, filename);
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, body } = parseFrontmatter(raw);
    const slug = filename.replace(/\.md$/i, '');

    const rawDate = data.date ? String(data.date).trim() : '';
    const parsedDate = rawDate ? new Date(rawDate) : fs.statSync(filePath).mtime;
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString().slice(0, 10)
      : rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
        ? rawDate
        : parsedDate.toISOString().slice(0, 10);

    return {
      slug,
      title: data.title || slug.replace(/-/g, ' '),
      date: isoDate,
      category: data.category || 'Guides',
      cover_image: data.cover_image || '',
      excerpt: data.excerpt || createExcerpt(body),
      reading_time: estimateReadingTime(body),
      file: `content/posts/${filename}`,
    };
  });

  // Sort newest first
  posts.sort((a, b) => new Date(b.date) - new Date(a.date));

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(posts, null, 2) + '\n', 'utf8');
  console.log(`Generated posts.json with ${posts.length} post${posts.length === 1 ? '' : 's'}.`);
}

buildPostsIndex();
