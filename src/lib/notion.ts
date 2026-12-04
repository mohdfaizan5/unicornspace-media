import { Client, collectPaginatedAPI, isFullBlock, isFullPage } from "@notionhq/client";
import { cache } from "react";

type RichText = { plain_text?: string; href?: string | null; text?: { link?: { url?: string } | null } };
type Property = {
  type?: string;
  title?: RichText[];
  rich_text?: RichText[];
  url?: string | null;
  date?: { start?: string | null } | null;
  multi_select?: Array<{ name?: string }>;
  select?: { name?: string } | null;
};

export type NotionBlock = {
  id: string;
  type: string;
  content: Record<string, unknown>;
  children: NotionBlock[];
};

export type NotionArticle = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  coverUrl?: string;
  tags: string[];
  blocks: NotionBlock[];
};

const token = process.env.NOTION_TOKEN;
const dataSourceId = process.env.NOTION_DATA_SOURCE_ID;
const databaseId = process.env.NOTION_DATABASE_ID;

export const isNotionConfigured = Boolean(token && (dataSourceId || databaseId));

function plainText(value: RichText[] | undefined) {
  return value?.map((item) => item.plain_text ?? "").join("") ?? "";
}

function property(properties: Record<string, unknown>, name: string) {
  return properties[name] as Property | undefined;
}

function textProperty(properties: Record<string, unknown>, names: string[]) {
  for (const name of names) {
    const value = property(properties, name);
    const text = plainText(value?.title ?? value?.rich_text);
    if (text) return text;
  }
  return "";
}

function dateProperty(properties: Record<string, unknown>, names: string[], fallback: string) {
  for (const name of names) {
    const start = property(properties, name)?.date?.start;
    if (start) return start;
  }
  return fallback;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function getDataSourceId(notion: Client) {
  if (dataSourceId) return dataSourceId;
  if (!databaseId) return null;

  const database = await notion.databases.retrieve({ database_id: databaseId });
  return "data_sources" in database ? database.data_sources[0]?.id ?? null : null;
}

async function toBlockTree(notion: Client, blockId: string): Promise<NotionBlock[]> {
  const children = await collectPaginatedAPI(notion.blocks.children.list, { block_id: blockId });
  return Promise.all(
    children.filter(isFullBlock).map(async (block) => ({
      id: block.id,
      type: block.type,
      content: (block as unknown as Record<string, unknown>)[block.type] as Record<string, unknown>,
      children: block.has_children ? await toBlockTree(notion, block.id) : [],
    }))
  );
}

async function fetchArticles(includeBlocks: boolean) {
  if (!isNotionConfigured || !token) return null;

  try {
    const notion = new Client({ auth: token });
    const sourceId = await getDataSourceId(notion);
    if (!sourceId) return [];

    const result = await collectPaginatedAPI(notion.dataSources.query, {
      data_source_id: sourceId,
      sorts: [{ timestamp: "last_edited_time", direction: "descending" }],
    });

    return Promise.all(
      result.filter(isFullPage).map(async (page) => {
        const properties = page.properties as Record<string, unknown>;
        const title = textProperty(properties, [process.env.NOTION_TITLE_PROPERTY ?? "Title", "Name"]);
        const configuredSlug = textProperty(properties, [process.env.NOTION_SLUG_PROPERTY ?? "Slug"]);
        const cover = page.cover;
        const coverUrl = cover?.type === "external" ? cover.external.url : cover?.type === "file" ? cover.file.url : undefined;
        const tags = property(properties, process.env.NOTION_TAGS_PROPERTY ?? "Tags");

        return {
          id: page.id,
          slug: configuredSlug || slugify(title) || page.id,
          title: title || "Untitled",
          summary: textProperty(properties, [process.env.NOTION_SUMMARY_PROPERTY ?? "Summary", "Description"]),
          publishedAt: dateProperty(properties, [process.env.NOTION_DATE_PROPERTY ?? "Published", "Date"], page.created_time),
          coverUrl,
          tags: tags?.multi_select?.map((tag) => tag.name ?? "").filter(Boolean) ?? (tags?.select?.name ? [tags.select.name] : []),
          blocks: includeBlocks ? await toBlockTree(notion, page.id) : [],
        } satisfies NotionArticle;
      })
    );
  } catch (error) {
    // A CMS outage should not take down the site; callers keep the local MDX fallback.
    console.error("Unable to load Notion articles", error);
    return null;
  }
}

export const getNotionArticles = cache(async () => fetchArticles(false));

export const getNotionArticle = cache(async (slug: string) => {
  const articles = await fetchArticles(true);
  return articles?.find((article) => article.slug === slug) ?? null;
});
