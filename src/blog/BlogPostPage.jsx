import { useEffect } from "react";
import { useParams } from "react-router-dom";
import "../site.css";
import { formatDate } from "../../api/_lib/text";
import { Footer, Header } from "../SiteChrome";
import PostBody from "./PostBody";
import { parsePost } from "./parsePost";
import firstPostSource from "./posts/when-shit-hits-the-fan.md?raw";
import { postForSlug } from "./posts";

const FIRST_POST = parsePost(firstPostSource);

export default function BlogPostPage() {
  const { slug } = useParams();
  const listed = postForSlug(slug);
  const post = listed?.slug === FIRST_POST.slug ? FIRST_POST : null;

  useEffect(() => {
    if (!post) window.location.replace(`/newsletter/${encodeURIComponent(slug || "")}`);
  }, [post, slug]);

  if (!post) return null;

  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="post">
        <article className="wrap post__article">
          <p className="label">Post {post.postNumber}</p>
          <h1 className="h1">{post.title}</h1>
          <p className="post__meta">
            <span>{post.author}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
          <PostBody blocks={post.blocks} />
        </article>
      </main>
      <Footer />
    </div>
  );
}
