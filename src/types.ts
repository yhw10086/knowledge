export type KnowledgeAsset = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type SearchResult = {
  assetId: string;
  title: string;
  snippet: string;
  tags: string[];
  score: number;
  matchedTerms: string[];
};

export type AgentTrace = {
  query: string;
  retrievedAssets: SearchResult[];
  finalAnswer: string;
  citations: string[];
  createdAt: string;
};
