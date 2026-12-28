#!/usr/bin/env node
// Rebuilds README.md from README.tmpl.md using live GitHub and blog feed data.
// Requires GH_TOKEN in the environment.
import { readFileSync, writeFileSync } from 'node:fs';

const LOGIN = 'WinTuner';
const FEED_URL = 'https://thanatphong.is-a.dev/feed.xml';
const token = process.env.GH_TOKEN;
if (!token) throw new Error('GH_TOKEN is required');

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'User-Agent': 'WinTuner-profile-readme',
};

const clean = (value) => (value ?? '').replace(/\s+/g, ' ').trim();
const mdText = (value) => clean(value).replace(/[[\]\\]/g, '\\$&');
const cell = (value) => mdText(value).replace(/\|/g, '\\|');

async function github(url, init) {
  const res = await fetch(url, { headers, ...init });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}`);
  return res.json();
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const decodeXml = (text) =>
  text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&(lt|gt|amp|quot|apos);/g, (_, name) => ({ lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" })[name]);

function feedTag(item, tag) {
  const match = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return match ? decodeXml(match[1]).trim() : '';
}

async function recentPosts() {
  const res = await fetch(FEED_URL, { headers: { 'User-Agent': headers['User-Agent'] } });
  if (!res.ok) throw new Error(`Feed ${res.status} for ${FEED_URL}`);
  const xml = await res.text();
  const rows = [];
  for (const item of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const title = feedTag(item[1], 'title');
    const link = feedTag(item[1], 'link');
    const date = new Date(feedTag(item[1], 'pubDate'));
    if (!title || !link || Number.isNaN(date.getTime())) continue;
    const day = String(date.getUTCDate()).padStart(2, '0');
    rows.push(`| ${MONTHS[date.getUTCMonth()]} ${day}, ${date.getUTCFullYear()} | [${cell(title)}](${link}) |`);
    if (rows.length === 5) break;
  }
  if (!rows.length) throw new Error('RSS feed returned no usable posts');
  return ['| Date | Article |', '| :--- | :--- |', ...rows];
}

const repoLine = (name, url, description) => {
  const desc = clean(description);
  return `- [${mdText(name)}](${url})${desc ? ` - ${desc}` : ''}`;
};

async function activeProjects() {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        commitContributionsByRepository(maxRepositories: 100) {
          repository { nameWithOwner url description isPrivate }
          contributions(last: 1) { nodes { occurredAt } }
        }
      }
    }
  }`;
  const data = await github('https://api.github.com/graphql', {
    method: 'POST',
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  if (data.errors) throw new Error(`GitHub GraphQL: ${JSON.stringify(data.errors)}`);
  const entries = data.data.user.contributionsCollection.commitContributionsByRepository
    .filter(({ repository: repo, contributions }) =>
      !repo.isPrivate &&
      repo.nameWithOwner.toLowerCase() !== `${LOGIN}/${LOGIN}`.toLowerCase() &&
      contributions.nodes.length > 0)
    .sort((a, b) => b.contributions.nodes[0].occurredAt.localeCompare(a.contributions.nodes[0].occurredAt));
  const lines = entries.slice(0, 5).map(({ repository: repo }) =>
    repoLine(repo.nameWithOwner, repo.url, repo.description));
  if (!lines.length) throw new Error('No active projects found');
  return lines;
}

async function recentPullRequests() {
  const query = encodeURIComponent(`type:pr author:${LOGIN} is:public -repo:${LOGIN}/${LOGIN}`);
  const data = await github(
    `https://api.github.com/search/issues?q=${query}&sort=created&order=desc&per_page=5`,
  );
  if (data.incomplete_results) throw new Error('GitHub returned incomplete pull-request results');
  const lines = data.items.map((pr) => {
    const repo = pr.repository_url.split('/repos/')[1];
    return `- [${mdText(pr.title)}](${pr.html_url}) on [${repo}](https://github.com/${repo})`;
  });
  if (!lines.length) throw new Error('No recent pull requests found');
  return lines;
}

async function recentStars() {
  const repos = await github(`https://api.github.com/users/${LOGIN}/starred?sort=created&direction=desc&per_page=5`);
  const lines = repos.filter((repo) => !repo.private)
    .map((repo) => repoLine(repo.full_name, repo.html_url, repo.description));
  if (!lines.length) throw new Error('No starred repositories found');
  return lines;
}

const sections = {
  RECENT_POSTS: await recentPosts(),
  ACTIVE_PROJECTS: await activeProjects(),
  RECENT_PULL_REQUESTS: await recentPullRequests(),
  RECENT_STARS: await recentStars(),
};

let readme = readFileSync('README.tmpl.md', 'utf8');
for (const [name, lines] of Object.entries(sections)) {
  const marker = `{{ ${name} }}`;
  if (readme.split(marker).length !== 2) throw new Error(`Expected exactly one ${marker} in README.tmpl.md`);
  readme = readme.replace(marker, () => lines.join('\n'));
}
writeFileSync('README.md', readme, 'utf8');
console.log('Wrote README.md');
