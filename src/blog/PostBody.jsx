import { splitInline } from "./parsePost";
import { youtubeEmbedUrl } from "./posts";

function Inline({ text }) {
  return splitInline(text).map((part, index) => (
    part.type === "link"
      ? <a key={index} href={part.href}>{part.value}</a>
      : <span key={index}>{part.value}</span>
  ));
}

function YoutubeEmbed() {
  return (
    <figure className="post__video">
      <iframe
        src={youtubeEmbedUrl()}
        title="Jill Heinerth on the dive where her safety line snapped"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </figure>
  );
}

function SubscribeCta() {
  return (
    <p className="post__subscribe">
      <a className="btn btn--fill" href="/newsletter">Subscribe</a>
    </p>
  );
}

export default function PostBody({ blocks }) {
  return (
    <div className="post__body">
      {blocks.map((block, index) => {
        if (block.startsWith("[[YOUTUBE_EMBED:")) return <YoutubeEmbed key={index} />;
        if (block === "[[SUBSCRIBE_BUTTON]]") return <SubscribeCta key={index} />;
        return <p key={index}><Inline text={block} /></p>;
      })}
    </div>
  );
}
