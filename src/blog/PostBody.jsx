import { imageFromBlock, splitInline, takeawaysFromBlock } from "./parsePost";
import { youtubeEmbedUrl, youtubeIdFromUrl } from "./posts";
import { SubscribeButton } from "../newsletter/SubscribeDialog";

function Inline({ text }) {
  return splitInline(text).map((part, index) => (
    part.type === "link"
      ? <a key={index} href={part.href}>{part.value}</a>
      : <span key={index}>{part.value}</span>
  ));
}

function YoutubeEmbed({ url }) {
  const id = youtubeIdFromUrl(url);
  if (!id) return null;
  return (
    <figure className="post__video">
      <iframe
        src={youtubeEmbedUrl(id)}
        title="Video"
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
      <SubscribeButton />
    </p>
  );
}

function Takeaways({ items }) {
  return (
    <aside className="post__takeaways">
      <h2>My key takeaways</h2>
      <ol>
        {items.map((item) => <li key={item}><Inline text={item} /></li>)}
      </ol>
    </aside>
  );
}

function youtubeUrlFromBlock(block) {
  const token = /^\[\[YOUTUBE_EMBED:\s*(.+?)\]\]$/.exec(block);
  if (token) return token[1].trim();
  const tag = /\{%\s*youtube\s+url="([^"]+)"\s*\/%\}/.exec(block);
  if (tag) return tag[1];
  if (/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube-nocookie\.com\/embed\/)[\w-]{11}/.test(block.trim())) {
    return block.trim();
  }
  return "";
}

function listFromBlock(block) {
  const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length && lines.every((line) => /^\d+\.\s+/.test(line))) {
    return { ordered: true, items: lines.map((line) => line.replace(/^\d+\.\s+/, "")) };
  }
  if (lines.length && lines.every((line) => /^[-*]\s+/.test(line))) {
    return { ordered: false, items: lines.map((line) => line.replace(/^[-*]\s+/, "")) };
  }
  return null;
}

export default function PostBody({ blocks }) {
  return (
    <div className="post__body">
      {blocks.map((block, index) => {
        const youtube = youtubeUrlFromBlock(block);
        if (youtube) return <YoutubeEmbed key={index} url={youtube} />;
        if (block === "[[SUBSCRIBE_BUTTON]]") return <SubscribeCta key={index} />;
        const takeaways = takeawaysFromBlock(block);
        if (takeaways) return <Takeaways key={index} items={takeaways} />;
        const image = imageFromBlock(block);
        if (image) {
          return <img key={index} className="post__photo" src={image.src} alt={image.alt} />;
        }
        const heading = /^(#{2,3})\s+(.+)$/.exec(block);
        if (heading) {
          const Tag = heading[1].length === 2 ? "h2" : "h3";
          return <Tag key={index}><Inline text={heading[2]} /></Tag>;
        }
        const list = listFromBlock(block);
        if (list) {
          const Tag = list.ordered ? "ol" : "ul";
          return <Tag key={index}>{list.items.map((item) => <li key={item}><Inline text={item} /></li>)}</Tag>;
        }
        return <p key={index}><Inline text={block} /></p>;
      })}
    </div>
  );
}
