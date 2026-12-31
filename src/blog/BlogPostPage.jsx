import { useEffect } from "react";
import { useParams } from "react-router-dom";
import "../site.css";
import { formatDate } from "../../api/_lib/text";
import { Footer, Header } from "../SiteChrome";
import Comments from "./Comments";
import LikeButton from "./LikeButton";
import MostLoved from "./MostLoved";
import PostBody from "./PostBody";
import { SubscribeButton } from "../newsletter/SubscribeDialog";
import { FIRST_POST_META, normalizeSlug, postPath } from "./posts";
import { storyForSlug } from "./stories";

export default function BlogPostPage() {
  const { slug } = useParams();
  const normalized = normalizeSlug(slug);
  const post = storyForSlug(normalized);

  useEffect(() => {
    if (normalized === FIRST_POST_META.legacySlug) {
      window.location.replace(postPath(FIRST_POST_META.slug));
      return;
    }
    if (!post) window.location.replace(`/newsletter/${encodeURIComponent(slug || "")}`);
  }, [normalized, post, slug]);

  if (!post || post.slug !== normalized) return null;

  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="post">
        <article className="wrap post__article">
          {post.label ? <p className="label">{post.label}</p> : null}
          <h1 className="h1">{post.title}</h1>
          <p className="post__meta">
            <span>{post.author}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
          {post.hero ? <img className="post__photo" src={post.hero} alt={post.title} /> : null}
          <PostBody blocks={post.blocks.filter((block) => block !== "[[SUBSCRIBE_BUTTON]]")} />
          <LikeButton slug={post.slug} />
          <MostLoved slug={post.slug} />
          <Comments slug={post.slug} />
          <p className="post__subscribe"><SubscribeButton /></p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
