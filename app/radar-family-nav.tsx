const radars = [
  ["AI Radar", "https://airadar.snackoverflowgeorge.com"],
  ["AI Leaderboard", "https://aileaderboardradar.snackoverflowgeorge.com"],
  ["Books Radar", "https://booksradar.snackoverflowgeorge.com"],
  ["Builder Radar", "https://georgebuilderradar.snackoverflowgeorge.com"],
  ["Hooks Radar", "https://hooksradar.snackoverflowgeorge.com"],
  ["Loops Radar", "https://loopsradar.snackoverflowgeorge.com"],
  ["Sports Radar", "https://sportsradar.snackoverflowgeorge.com"],
] as const;

export function RadarFamilyNav({ current }: { current: string }) {
  return (
    <div className="radar-family-bar">
      <a className="radar-family-label" href="https://snackoverflowgeorge.com">
        George&apos;s Radar Family
      </a>
      <details className="radar-switcher">
        <summary aria-label={`Switch Radar. Current: ${current}`}>
          <span>Switch Radar</span>
          <strong>{current}</strong>
        </summary>
        <nav aria-label="Radar family">
          {radars.map(([label, href]) => (
            <a aria-current={label === current ? "page" : undefined} href={href} key={href}>
              <span>{label}</span>
              <small>{label === current ? "Current" : "Open"}</small>
            </a>
          ))}
        </nav>
      </details>
    </div>
  );
}
