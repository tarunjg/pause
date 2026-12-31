import { useState } from "react";
import { imageFromBlock, quoteFromBlock, splitInline, takeawaysFromBlock } from "./parsePost";
import { youtubeEmbedUrl, youtubeIdFromUrl } from "./posts";
import { SubscribeButton } from "../newsletter/SubscribeDialog";

const BRAIN_SRC = "/stories/when-$hit-hits-the-fan/brain-stress-1.png";

function BrainDiagram() {
  const [visible, setVisible] = useState(false);
  return (
    <figure className="post__diagram" hidden={!visible}>
      <a href={BRAIN_SRC} target="_blank" rel="noopener noreferrer">
        <img
          src={BRAIN_SRC}
          alt="Three-step blue-and-white diagram showing the amygdala detecting a threat, stress spreading while the prefrontal cortex weakens, and a pause helping the prefrontal cortex come back online."
          width="1600"
          height="1067"
          onLoad={() => setVisible(true)}
          onError={() => setVisible(false)}
        />
      </a>
      <figcaption>Under stress, the amygdala helps trigger the stress response and the prefrontal cortex weakens; a pause can help the planner come back online.</figcaption>
    </figure>
  );
}

function Inline({ text }) {
  return splitInline(text).map((part, index) => {
    if (part.type === "link") return <a key={index} href={part.href}>{part.value}</a>;
    if (part.type === "strong") return <strong key={index}>{part.value}</strong>;
    if (part.type === "em") return <em key={index}>{part.value}</em>;
    return <span key={index}>{part.value}</span>;
  });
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

function postBlocksAreSources(blocks, index) {
  return blocks[index - 1] === "## Sources";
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
        if (image && !image.caption) {
          return <img key={index} className="post__photo" src={image.src} alt={image.alt} />;
        }
        if (image) {
          return (
            <figure key={index} className="post__figure">
              <img className="post__photo" src={image.src} alt={image.alt} />
              <figcaption>{image.caption}</figcaption>
            </figure>
          );
        }
        const quote = quoteFromBlock(block);
        if (quote) return <blockquote key={index}><Inline text={quote} /></blockquote>;
        if (block === "{% brain /%}") return <BrainDiagram key={index} />;
        const heading = /^(#{2,3})\s+(.+)$/.exec(block);
        if (heading) {
          const Tag = heading[1].length === 2 ? "h2" : "h3";
          const sources = heading[2] === "Sources";
          return <Tag key={index} className={sources ? "post__sources-title" : undefined}><Inline text={heading[2]} /></Tag>;
        }
        const list = listFromBlock(block);
        if (list) {
          const Tag = list.ordered ? "ol" : "ul";
          const sources = postBlocksAreSources(blocks, index);
          return <Tag key={index} className={sources ? "post__sources" : undefined}>{list.items.map((item) => <li key={item}><Inline text={item} /></li>)}</Tag>;
        }
        return <p key={index}><Inline text={block} /></p>;
      })}
    </div>
  );
}
