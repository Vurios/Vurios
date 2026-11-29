// Counts what is on the live portfolio, so the profile follows it: add a
// project or a certificate there and the numbers here change the next day.
// If the page cannot be read, or its markup moves, the last known numbers
// are used instead of a wrong guess.

export const KNOWN = {
  projects: 5,
  podiums: 3,
  honours: 7,
  honoursAt: "NASA SPACE APPS CHALLENGE 2026",
  internships: 3,
  certificates: 6,
  deansSince: 2023,
};

export async function portfolioRecord(url = "https://kim-deguzman.vercel.app/") {
  let html;
  try {
    const res = await fetch(url, { headers: { "user-agent": "profile-sky-builder" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = (await res.text()).replace(/<!--[\s\S]*?-->/g, "");
  } catch (err) {
    console.warn(`portfolio unreachable (${err.message}); using the last known numbers`);
    return { ...KNOWN, source: "fallback" };
  }

  const section = (id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? "";
  const count = (s, re) => (s.match(re) ?? []).length;
  const achievements = section("achievements");
  const featured = achievements.split(/<li class="card achievement/).find((c) => c.includes("achievement--featured")) ?? "";
  const title = featured.match(/class="achievement__title">([^<]+)</)?.[1] ?? "";

  const found = {
    projects: count(section("projects"), /<li class="card project/g),
    podiums: count(achievements, /class="achievement__place"/g),
    honours: featured ? 1 + count(featured, /class="pill pill--text"/g) : 0,
    honoursAt: title.split(":")[0].trim().toUpperCase(),
    internships: count(section("internships"), /<li class="tl"/g),
    certificates: count(section("certificates"), /<li class="cert"/g),
    deansSince: Number(html.match(/A\.Y\. (\d{4}) to present/)?.[1] ?? 0),
  };
  const out = { source: "live" };
  for (const [k, v] of Object.entries(KNOWN)) {
    const ok = typeof v === "number" ? Number.isFinite(found[k]) && found[k] > 0 : Boolean(found[k]);
    out[k] = ok ? found[k] : v;
    if (!ok) console.warn(`portfolio: could not read ${k}; using ${v}`);
  }
  return out;
}
