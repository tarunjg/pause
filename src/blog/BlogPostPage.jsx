import { useEffect, useState } from "react";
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
import { blocksFromBody } from "./parsePost";
import { storyForSlug } from "./stories";
import { applyPageSeo } from "../seo";

function fromRemote(row) {
  return {
    title: row.title,
    dek: row.dek,
    label: row.label,
    author: row.author,
    slug: row.slug,
    date: row.date,
    body: row.body,
    blocks: blocksFromBody(row.body),
    shareImage: row.shareImage,
  };
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const normalized = normalizeSlug(slug);
  const filePost = storyForSlug(normalized);
  const [remote, setRemote] = useState(undefined);

  useEffect(() => {
    if (normalized === FIRST_POST_META.legacySlug) {
      window.location.replace(postPath(FIRST_POST_META.slug));
      return undefined;
    }
    let cancelled = false;
    fetch(`/api/blog/story?slug=${encodeURIComponent(normalized)}`)
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 404) { setRemote(null); return; }
        if (!response.ok) { setRemote(undefined); return; }
        setRemote(fromRemote(await response.json()));
      })
      .catch(() => { if (!cancelled) setRemote(undefined); });
    return () => { cancelled = true; };
  }, [normalized]);

  const dbAnswered = remote !== undefined;
  const post = dbAnswered ? remote : filePost;

  useEffect(() => {
    if (normalized === FIRST_POST_META.legacySlug) return;
    if (dbAnswered && !remote) {
      window.location.replace(filePost ? "/blog" : `/newsletter/${encodeURIComponent(slug || "")}`);
    }
  }, [normalized, dbAnswered, remote, filePost, slug]);

  useEffect(() => {
    if (!post) return;
    applyPageSeo(`/blog/${post.slug}`);
    if (post.title) document.title = `${post.title} | Pause Lab`;
  }, [post]);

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
