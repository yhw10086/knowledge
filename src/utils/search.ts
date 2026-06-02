import type { KnowledgeAsset, SearchResult } from "../types";

const MAX_RESULTS = 3;
const MAX_SNIPPET_LENGTH = 96;

const vocabulary = [
  "aios",
  "agent",
  "agent trace",
  "知识库",
  "知识资产",
  "智能体",
  "工具调用",
  "工作流",
  "检索",
  "引用",
  "相似度",
  "权限",
  "向量",
  "文档",
  "业务流程",
  "多智能体"
];

function normalizeText(value: string) {
  return value.trim().toLowerCase();
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function extractChineseBigrams(value: string) {
  const chars = Array.from(value.replace(/[^\p{Script=Han}]/gu, ""));
  const bigrams: string[] = [];

  for (let index = 0; index < chars.length - 1; index += 1) {
    bigrams.push(`${chars[index]}${chars[index + 1]}`);
  }

  return bigrams;
}

export function tokenizeQuery(query: string) {
  const normalized = normalizeText(query);
  const alphanumericTokens = normalized.match(/[a-z0-9]+/g) ?? [];
  const knownTerms = vocabulary.filter((term) => normalized.includes(term));
  const chineseBigrams = extractChineseBigrams(normalized);

  return unique([...knownTerms, ...alphanumericTokens, ...chineseBigrams]).filter(
    (term) => term.length > 1
  );
}

function scoreAsset(asset: KnowledgeAsset, query: string, queryTerms: string[]) {
  const normalizedQuery = normalizeText(query);
  const title = normalizeText(asset.title);
  const content = normalizeText(asset.content);
  const tags = asset.tags.map(normalizeText);
  const haystack = `${title} ${content} ${tags.join(" ")}`;

  let score = 0;
  const matchedTerms: string[] = [];

  if (normalizedQuery && haystack.includes(normalizedQuery)) {
    score += 8;
    matchedTerms.push(normalizedQuery);
  }

  queryTerms.forEach((term) => {
    if (tags.some((tag) => tag.includes(term))) {
      score += 5;
      matchedTerms.push(term);
    }

    if (title.includes(term)) {
      score += 4;
      matchedTerms.push(term);
    }

    if (content.includes(term)) {
      score += 2;
      matchedTerms.push(term);
    }
  });

  return {
    score,
    matchedTerms: unique(matchedTerms)
  };
}

function buildSnippet(asset: KnowledgeAsset, matchedTerms: string[]) {
  const firstTerm = matchedTerms.find((term) => asset.content.toLowerCase().includes(term));
  const content = asset.content;

  if (!firstTerm) {
    return content.length > MAX_SNIPPET_LENGTH
      ? `${content.slice(0, MAX_SNIPPET_LENGTH)}...`
      : content;
  }

  const index = content.toLowerCase().indexOf(firstTerm);
  const start = Math.max(0, index - 28);
  const end = Math.min(content.length, start + MAX_SNIPPET_LENGTH);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < content.length ? "..." : "";

  return `${prefix}${content.slice(start, end)}${suffix}`;
}

export function searchAssets(assets: KnowledgeAsset[], query: string): SearchResult[] {
  const queryTerms = tokenizeQuery(query);

  if (!query.trim()) {
    return [];
  }

  return assets
    .map((asset) => {
      const { score, matchedTerms } = scoreAsset(asset, query, queryTerms);

      return {
        assetId: asset.id,
        title: asset.title,
        snippet: buildSnippet(asset, matchedTerms),
        tags: asset.tags,
        score,
        matchedTerms
      };
    })
    .filter((result) => result.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, MAX_RESULTS);
}

export function generateAnswer(query: string, results: SearchResult[]) {
  if (!query.trim()) {
    return "请输入一个问题后，Agent 会先检索知识资产，再基于命中内容生成回答。";
  }

  if (results.length === 0) {
    return "当前知识资产中没有找到足够相关的内容。建议新增更具体的知识资产，或换一个包含业务关键词的问题。";
  }

  const mainPoints = results
    .map((result) => `「${result.title}」说明：${result.snippet.replace(/\.\.\./g, "")}`)
    .join(" ");

  return `基于已检索到的 ${results.length} 条知识资产，可以回答：${mainPoints}`;
}
