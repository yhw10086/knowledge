# Knowledge Agent Workbench
知识资产问答 Web App。系统支持展示知识资产、新增知识资产、检索相关资产、基于检索结果生成 mock answer、展示引用来源，并记录简单的 Agent Trace。

## 技术栈

- React + TypeScript + Vite：轻量、启动快，适合在短时间内完成可运行前端应用。
- Tailwind CSS：便于快速实现一致的间距、颜色、响应式布局和交互状态。
- lucide-react：用于按钮和功能区图标，让界面更接近真实产品工具。
- localStorage：用于保存新增知识资产，避免后端复杂度，同时保留后续迁移空间。

## 启动方式

```bash
npm install
npm run dev
```

构建检查：

```bash
npm run build
```

类型检查：

```bash
npm run lint
```

## 已完成功能

- 展示知识资产列表，内置 3 条初始化数据：
  - AIOS 平台介绍
  - 数字资产知识库
  - Agent 工作流
- 支持新增知识资产，字段包含 Title、Content、Tags。
- 新增资产会写入 localStorage，刷新页面后仍保留。
- 支持用户向 Agent 提问。
- 支持基础检索，返回 top 3 相关知识片段。
- Agent 基于检索结果生成 mock answer。
- 展示引用来源。
- 展示 Agent Trace / 检索过程，包括 Query、Retrieved Assets、Scores 和 Final Answer。
- 覆盖空状态、错误状态、加载状态和按钮禁用状态。

## 数据结构设计

```ts
type KnowledgeAsset = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};
```

检索结果结构：

```ts
type SearchResult = {
  assetId: string;
  title: string;
  snippet: string;
  tags: string[];
  score: number;
  matchedTerms: string[];
};
```

Agent Trace 结构：

```ts
type AgentTrace = {
  query: string;
  retrievedAssets: SearchResult[];
  finalAnswer: string;
  citations: string[];
  createdAt: string;
};
```

## 如何设计知识资产的数据结构？

知识资产采用扁平结构，包含 `id`、`title`、`content`、`tags`、`createdAt` 和 `updatedAt`。其中 `title` 和 `content` 用于主要检索，`tags` 用于增强分类和命中权重，时间字段用于后续排序、审计或同步。当前结构足够支撑本地检索，也方便后续扩展到数据库表或向量索引。

## 如何实现检索？

当前检索逻辑位于 `src/utils/search.ts`，采用关键词匹配 + 简单相似度评分：

- 对用户问题做英文/数字 token 提取。
- 对中文内容提取 bigram，提升中文短句匹配能力。
- 对业务词表进行命中增强，例如 `知识库`、`Agent Trace`、`工具调用`、`工作流`。
- 根据命中位置加权：标签权重最高，其次标题，再次正文。
- 返回分数最高的 top 3 资产，并生成片段摘要。

这个方案不依赖真实向量数据库，便于评审直接运行和理解，同时保留清晰的数据结构。

## 如果接入真实向量数据库，会怎么改？

会把 `KnowledgeAsset` 拆成持久化数据和索引数据两层：

- 资产数据进入 SQLite、PostgreSQL 或业务数据库。
- 对 `title`、`content`、`tags` 拼接后的文本生成 embedding。
- 将 embedding 写入向量数据库，例如 pgvector、Milvus、Pinecone 或 Qdrant。
- 查询时先对用户问题生成 query embedding，再做向量相似度召回。
- 召回结果仍使用当前 `SearchResult` 结构返回给前端。

这样可以保持 UI 和 Agent Trace 基本不变，只替换 `searchAssets` 的内部实现。

## 如果支持多租户，会怎么改？

会在知识资产结构中增加 `tenantId`、`ownerId`、`visibility`、`permissions` 等字段。检索时必须先按租户和权限过滤，再进行关键词或向量召回。后端 API 需要从登录态解析用户身份，保证不同租户之间的数据隔离。localStorage 也会替换为后端数据库，避免多用户数据混在浏览器本地。

## 如果这个系统上线到真实 ToB 场景，最担心的问题是什么？

最担心的是权限边界和答案可信度。ToB 知识库往往包含客户资料、合同、内部流程和销售策略，如果检索层没有严格做权限过滤，Agent 可能泄露不该展示的内容。另一个风险是 mock 或 LLM 生成答案可能误读知识来源，因此真实场景中需要引用可追溯、答案置信度、人工反馈、日志审计和敏感内容拦截。

## 技术取舍说明

本项目选择 React + Vite 而不是 Next.js，是因为笔试需求主要是一个前端工作台，不需要 SSR、文件路由或服务端 API。Vite 项目结构更轻，能把时间集中在检索逻辑、Agent Trace 和 UI 完整度上。

数据存储选择 localStorage，是为了降低后端实现复杂度，同时满足“新增资产后出现在列表中”的核心要求。README 中已说明如果接入真实向量库、多租户或 ToB 权限系统，应如何扩展。

Agent 回答采用 mock answer，不接真实 LLM。生成逻辑严格基于检索结果，避免凭空回答，并通过引用来源和 Trace 展示推理链路。

## 未完成事项

- 未接入真实 LLM。
- 未接入真实向量数据库。
- 未实现登录、多租户和权限控制。
- 未实现后端 API。

## 如果继续迭代

- 接入后端 API，将 localStorage 替换为 SQLite 或 PostgreSQL。
- 使用 embedding 模型和向量数据库替换当前关键词检索。
- 增加用户登录、租户隔离和知识资产权限控制。
- 增加答案反馈、引用高亮和 Trace 日志导出。
- 增加单元测试和端到端测试。
