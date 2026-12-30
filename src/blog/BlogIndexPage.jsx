import "../site.css";
import { formatDate } from "../../api/_lib/text";
import { Footer, Header } from "../SiteChrome";
import { POSTS, postPath } from "./posts";

export default function BlogIndexPage() {
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="connect">
        <div className="wrap">
          <p className="label">Notes</p>
          <h1 className="h1">From the practice.</h1>
          <p className="lede">Writing from the work. <a href="/newsletter">Subscribe to the newsletter</a></p>
          <ul className="issues">
            {POSTS.map((post) => (
              <li key={post.slug}>
                <a className="issue" href={postPath(post.slug)}>
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <div>
                    <p className="issue__kicker">Post {post.postNumber}</p>
                    <h3>{post.title}</h3>
                    <p>{post.description}</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
}
