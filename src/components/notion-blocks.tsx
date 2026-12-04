import type { NotionBlock } from "@/lib/notion";

type RichText = { plain_text?: string; href?: string | null; text?: { link?: { url?: string } | null } };

function richText(value: unknown) {
  const items = Array.isArray(value) ? (value as RichText[]) : [];
  return items.map((item, index) => {
    const href = item.href ?? item.text?.link?.url;
    return href ? <a key={index} href={href} target="_blank" rel="noreferrer">{item.plain_text}</a> : <span key={index}>{item.plain_text}</span>;
  });
}

function content(block: NotionBlock) {
  return block.content as { rich_text?: unknown; caption?: unknown; language?: string; checked?: boolean; url?: string; external?: { url?: string }; file?: { url?: string } };
}

function Block({ block }: { block: NotionBlock }) {
  const value = content(block);
  const children = block.children.length > 0 ? <NotionBlocks blocks={block.children} /> : null;

  switch (block.type) {
    case "heading_1": return <><h1>{richText(value.rich_text)}</h1>{children}</>;
    case "heading_2": return <><h2>{richText(value.rich_text)}</h2>{children}</>;
    case "heading_3": return <><h3>{richText(value.rich_text)}</h3>{children}</>;
    case "bulleted_list_item": return <ul><li>{richText(value.rich_text)}{children}</li></ul>;
    case "numbered_list_item": return <ol><li>{richText(value.rich_text)}{children}</li></ol>;
    case "to_do": return <div className="flex gap-2"><input type="checkbox" checked={value.checked} readOnly aria-label="Task complete" /> <span>{richText(value.rich_text)}</span>{children}</div>;
    case "quote": return <blockquote>{richText(value.rich_text)}{children}</blockquote>;
    case "code": return <><pre><code className={value.language ? `language-${value.language}` : undefined}>{richText(value.rich_text)}</code></pre>{children}</>;
    case "divider": return <hr />;
    case "image": {
      const src = value.external?.url ?? value.file?.url;
      return src ? <figure><img src={src} alt="" className="rounded-lg" /><figcaption>{richText(value.caption)}</figcaption></figure> : null;
    }
    case "bookmark": return value.url ? <p><a href={value.url} target="_blank" rel="noreferrer">{value.url}</a></p> : null;
    default: return <p>{richText(value.rich_text)}{children}</p>;
  }
}

export function NotionBlocks({ blocks }: { blocks: NotionBlock[] }) {
  return <>{blocks.map((block) => <Block key={block.id} block={block} />)}</>;
}
