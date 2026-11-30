// Reads the public picture of a GitHub account: the contribution calendar
// for the last year, public repositories and their languages. Private work
// shows in the calendar as plain counts when the account shares it (or when
// the token is the account's own); no private name is ever read.

const QUERY = `query($login: String!) {
  user(login: $login) {
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: {field: PUSHED_AT, direction: DESC}) {
      totalCount
      nodes {
        name isFork pushedAt stargazerCount
        languages(first: 12, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
  }
}`;

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export async function githubStats(login, token) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "profile-sky-builder" },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub said: ${JSON.stringify(json.errors ?? json)}`);
  const user = json.data.user;
  const cc = user.contributionsCollection;

  // the calendar, as weeks of days
  const weeks = cc.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, weekday: d.weekday, count: d.contributionCount, level: LEVEL[d.contributionLevel] ?? 0 })),
  );
  const days = weeks.flat();
  let best = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  const byMonth = new Map();
  for (const d of days) byMonth.set(d.date.slice(0, 7), (byMonth.get(d.date.slice(0, 7)) ?? 0) + d.count);
  const [busyKey, busyCount] = [...byMonth.entries()].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0];
  const brightest = [...days].sort((a, b) => b.count - a.count || b.date.localeCompare(a.date))[0];

  // languages across public repositories, by bytes; this profile repo's
  // own build scripts are left out so they do not skew the mix
  const repos = user.repositories.nodes.filter((r) => !r.isFork && r.name.toLowerCase() !== login.toLowerCase());
  const langs = new Map();
  for (const r of repos)
    for (const e of r.languages.edges) {
      const cur = langs.get(e.node.name) ?? { size: 0, color: e.node.color };
      cur.size += e.size;
      langs.set(e.node.name, cur);
    }
  const total = [...langs.values()].reduce((s, l) => s + l.size, 0) || 1;
  const sorted = [...langs.entries()].map(([name, l]) => ({ name, color: l.color ?? "#888888", share: l.size / total })).sort((a, b) => b.share - a.share);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((s, l) => s + l.share, 0);
  if (rest > 0) top.push({ name: "Other", color: null, share: rest });

  const last = repos[0];
  return {
    weeks,
    total: cc.contributionCalendar.totalContributions,
    private: cc.restrictedContributionsCount,
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    activeDays: days.filter((d) => d.count > 0).length,
    longestStreak: best,
    busiest: { month: MONTHS[Number(busyKey.slice(5)) - 1], year: busyKey.slice(0, 4), count: busyCount },
    brightest,
    languages: top,
    publicRepos: user.repositories.totalCount,
    stars: repos.reduce((s, r) => s + r.stargazerCount, 0),
    lastPush: last ? { repo: last.name, at: last.pushedAt } : null,
    first: days[0]?.date,
    last: days[days.length - 1]?.date,
  };
}

export { MONTHS };
