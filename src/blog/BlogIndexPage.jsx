import { useEffect, useState } from "react";
import "../site.css";
import { Footer, Header } from "../SiteChrome";

export default function BlogIndexPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Notes — Pause Lab";
    fetch("/api/blog/posts")
      .then((response) => response.json())
      .then((data) => { setPosts(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="connect">
        <div className="wrap">
          <p className="label">Notes</p>
          <h1 className="h1">From the practice.</h1>
          {loading && <p className="lede">Loading…</p>}
          <ul className="blog-list">
            {posts.map((post) => (
              <li key={post.id}>
                <a className="blog-card" href={`/blog/${post.slug}`}>
                  <div>
                    <h2>{post.title}</h2>
                    <p>{(post.body_text || "").slice(0, 140)}</p>
                    {post.sent_at && (
                      <time dateTime={post.sent_at}>
                        {new Date(post.sent_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                      </time>
                    )}
                  </div>
                </a>
              </li>
            ))}
          </ul>
          {!loading && posts.length === 0 && <p className="lede">No notes yet.</p>}
        </div>
      </main>
      <Footer />
    </div>
  );
}
