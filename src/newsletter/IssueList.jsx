import { useCallback, useEffect, useState } from "react";
import { formatDate } from "../../api/_lib/text";

export default function IssueList({ empty }) {
  const [issues, setIssues] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    fetch("/api/blog/posts")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(setIssues)
      .catch(() => setFailed(true));
  }, []);

  useEffect(load, [load]);

  if (failed) {
    return (
      <p className="issues__note" role="status">
        Past issues aren’t loading right now. <button type="button" className="text-btn" onClick={load}>Try again</button>
      </p>
    );
  }
  if (!issues) return <div className="issues__pending" aria-busy="true" />;
  if (issues.length === 0) return <p className="issues__note">{empty}</p>;

  return (
    <ul className="issues">
      {issues.map((issue) => (
        <li key={issue.id}>
          <a className="issue" href={`/newsletter/${encodeURIComponent(issue.slug)}`}>
            <time dateTime={issue.sent_at}>{formatDate(issue.sent_at)}</time>
            <div>
              <h3>{issue.title}</h3>
              <p>{issue.excerpt}</p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
