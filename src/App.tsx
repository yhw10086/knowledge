import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import {
  Activity,
  BookOpen,
  Brain,
  Database,
  FilePlus2,
  Loader2,
  Search,
  Sparkles,
  Tags
} from "lucide-react";
import type { AgentTrace, KnowledgeAsset, SearchResult } from "./types";
import { generateAnswer, searchAssets } from "./utils/search";
import { loadAssets, saveAssets } from "./utils/storage";

type AssetFormState = {
  title: string;
  content: string;
  tags: string;
};

const emptyForm: AssetFormState = {
  title: "",
  content: "",
  tags: ""
};

function createAsset(form: AssetFormState): KnowledgeAsset {
  const now = new Date().toISOString();

  return {
    id: `asset-${Date.now()}`,
    title: form.title.trim(),
    content: form.content.trim(),
    tags: form.tags
      .split(/[,，;；]/)
      .map((tag) => tag.trim())
      .filter(Boolean),
    createdAt: now,
    updatedAt: now
  };
}

function AppHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#2f6fed] text-white shadow-soft">
            <Brain size={22} aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-slate-950">
              知识资产检索与 Agent 问答工作台
            </h1>
          </div>
        </div>
        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 md:flex">
          <Activity size={16} aria-hidden="true" />
          Mock Answer · LocalStorage
        </div>
      </div>
    </header>
  );
}

function MetricTile({
  label,
  value,
  icon
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className="text-[#2f6fed]">{icon}</span>
      </div>
      <strong className="text-2xl font-semibold text-slate-950">{value}</strong>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
      <p className="font-medium text-slate-800">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function AssetList({ assets }: { assets: KnowledgeAsset[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-950">知识资产列表</h2>
          <p className="mt-1 text-sm text-slate-500">默认内置 3 条数据，新增资产会保存在本地。</p>
        </div>
        <BookOpen size={20} className="text-[#2f6fed]" aria-hidden="true" />
      </div>

      <div className="space-y-3">
        {assets.map((asset) => (
          <article
            key={asset.id}
            className="rounded-lg border border-slate-200 bg-slate-50 p-4 transition hover:border-[#2f6fed]/40 hover:bg-white"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-950">{asset.title}</h3>
              <span className="text-xs text-slate-400">
                {new Date(asset.updatedAt).toLocaleDateString("zh-CN")}
              </span>
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{asset.content}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {asset.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AssetForm({
  onCreateAsset
}: {
  onCreateAsset: (asset: KnowledgeAsset) => void;
}) {
  const [form, setForm] = useState<AssetFormState>(emptyForm);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  function updateField(field: keyof AssetFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setStatus("idle");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim() || !form.content.trim()) {
      setStatus("error");
      return;
    }

    onCreateAsset(createAsset(form));
    setForm(emptyForm);
    setStatus("success");
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">新增知识资产</h2>
          <p className="mt-1 text-sm text-slate-500">填写标题、正文和标签后进入检索范围。</p>
        </div>
        <FilePlus2 size={20} className="text-[#2f6fed]" aria-hidden="true" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Title</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="例如：客户成功交付流程"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Content</span>
          <textarea
            className="mt-2 min-h-32 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400"
            value={form.content}
            onChange={(event) => updateField("content", event.target.value)}
            placeholder="输入可被 Agent 检索和引用的知识内容"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Tags</span>
          <input
            className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            value={form.tags}
            onChange={(event) => updateField("tags", event.target.value)}
            placeholder="用英文逗号分隔，例如：Agent, 检索, 权限"
          />
        </label>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2f6fed] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#255dcc]"
            type="submit"
          >
            <FilePlus2 size={16} aria-hidden="true" />
            新增资产
          </button>
          {status === "success" ? (
            <p className="text-sm text-emerald-600">新增成功，资产已进入列表和检索范围。</p>
          ) : null}
          {status === "error" ? (
            <p className="text-sm text-rose-600">请至少填写标题和正文内容。</p>
          ) : null}
        </div>
      </form>
    </section>
  );
}

function SearchResults({ results }: { results: SearchResult[] }) {
  if (results.length === 0) {
    return (
      <EmptyState
        title="暂无检索结果"
        description="输入问题后，系统会展示 top 3 相关知识片段和相似度分数。"
      />
    );
  }

  return (
    <div className="space-y-3">
      {results.map((result, index) => (
        <article key={result.assetId} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-[#e9f0ff] text-sm font-semibold text-[#2f6fed]">
                {index + 1}
              </span>
              <h3 className="font-semibold text-slate-950">{result.title}</h3>
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Score {result.score}
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">{result.snippet}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {result.matchedTerms.slice(0, 4).map((term) => (
              <span key={term} className="rounded-md bg-[#eef7f1] px-2 py-1 text-xs text-emerald-700">
                {term}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function AgentAnswer({
  trace,
  isLoading
}: {
  trace: AgentTrace | null;
  isLoading: boolean;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Agent 回答</h2>
          <p className="mt-1 text-sm text-slate-500">基于检索结果生成 mock answer，并展示引用来源。</p>
        </div>
        {isLoading ? (
          <Loader2 size={20} className="animate-spin text-[#2f6fed]" aria-hidden="true" />
        ) : (
          <Sparkles size={20} className="text-[#2f6fed]" aria-hidden="true" />
        )}
      </div>

      {trace ? (
        <div>
          <div className="rounded-lg bg-slate-950 p-4 text-sm leading-6 text-white">
            {trace.finalAnswer}
          </div>
          <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-800">引用来源</h3>
            <div className="flex flex-wrap gap-2">
              {trace.citations.map((citation) => (
                <span
                  key={citation}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600"
                >
                  {citation}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          title="等待用户提问"
          description="提交问题后，这里会展示最终答案和引用来源。"
        />
      )}
    </section>
  );
}

function TracePanel({ trace }: { trace: AgentTrace | null }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">Agent Trace / 检索过程</h2>
          <p className="mt-1 text-sm text-slate-500">展示 Query、Retrieved Assets、Scores 和 Final Answer。</p>
        </div>
        <Database size={20} className="text-[#2f6fed]" aria-hidden="true" />
      </div>

      {trace ? (
        <div className="space-y-4 text-sm">
          <div>
            <span className="font-semibold text-slate-800">Query</span>
            <p className="mt-1 rounded-lg bg-slate-50 p-3 text-slate-600">{trace.query}</p>
          </div>
          <div>
            <span className="font-semibold text-slate-800">Retrieved Assets</span>
            <div className="mt-2 space-y-2">
              {trace.retrievedAssets.length > 0 ? (
                trace.retrievedAssets.map((result) => (
                  <div
                    key={result.assetId}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <span className="text-slate-700">{result.title}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      {result.score}
                    </span>
                  </div>
                ))
              ) : (
                <p className="rounded-lg bg-slate-50 p-3 text-slate-500">没有命中知识资产。</p>
              )}
            </div>
          </div>
          <div>
            <span className="font-semibold text-slate-800">Final Answer</span>
            <p className="mt-1 rounded-lg bg-slate-50 p-3 leading-6 text-slate-600">
              {trace.finalAnswer}
            </p>
          </div>
        </div>
      ) : (
        <EmptyState
          title="暂无 Trace"
          description="Agent 回答生成后，检索链路会同步记录在这里。"
        />
      )}
    </section>
  );
}

function QuestionPanel({
  assets,
  onTraceCreated
}: {
  assets: KnowledgeAsset[];
  onTraceCreated: (trace: AgentTrace) => void;
}) {
  const [query, setQuery] = useState("AIOS 的 Agent 支持哪些能力？");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  function runAgent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    window.setTimeout(() => {
      const nextResults = searchAssets(assets, query);
      const finalAnswer = generateAnswer(query, nextResults);
      const nextTrace: AgentTrace = {
        query,
        retrievedAssets: nextResults,
        finalAnswer,
        citations:
          nextResults.length > 0
            ? nextResults.map((result, index) => `引用 ${index + 1}: ${result.title}`)
            : ["无引用来源"],
        createdAt: new Date().toISOString()
      };

      setResults(nextResults);
      onTraceCreated(nextTrace);
      setIsLoading(false);
    }, 240);
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-950">用户提问与检索</h2>
          <p className="mt-1 text-sm text-slate-500">Agent 会先检索知识资产，再基于结果生成答案。</p>
        </div>
        <Search size={20} className="text-[#2f6fed]" aria-hidden="true" />
      </div>

      <form onSubmit={runAgent}>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Question</span>
          <textarea
            className="mt-2 min-h-24 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例如：AIOS 支持哪些能力？"
          />
        </label>
        <button
          className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-[#2f6fed] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#255dcc] disabled:cursor-not-allowed disabled:bg-slate-300"
          type="submit"
          disabled={isLoading || !query.trim()}
        >
          {isLoading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Search size={16} aria-hidden="true" />}
          运行 Agent
        </button>
      </form>

      <div className="mt-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-800">Top 3 检索结果</h3>
        <SearchResults results={results} />
      </div>
    </section>
  );
}

export default function App() {
  const [assets, setAssets] = useState<KnowledgeAsset[]>(() => loadAssets());
  const [trace, setTrace] = useState<AgentTrace | null>(null);
  const [isAnswerLoading, setIsAnswerLoading] = useState(false);

  useEffect(() => {
    saveAssets(assets);
  }, [assets]);

  function handleCreateAsset(asset: KnowledgeAsset) {
    setAssets((currentAssets) => [asset, ...currentAssets]);
  }

  function handleTraceCreated(nextTrace: AgentTrace) {
    setIsAnswerLoading(true);
    setTrace(nextTrace);
    window.setTimeout(() => setIsAnswerLoading(false), 260);
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-5 py-6 lg:py-8">
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <MetricTile label="知识资产" value={assets.length} icon={<BookOpen size={18} />} />
          <MetricTile label="检索返回" value="Top 3" icon={<Search size={18} />} />
          <MetricTile label="回答模式" value="Mock" icon={<Sparkles size={18} />} />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="space-y-6">
            <QuestionPanel assets={assets} onTraceCreated={handleTraceCreated} />
            <AgentAnswer trace={trace} isLoading={isAnswerLoading} />
            <TracePanel trace={trace} />
          </div>

          <aside className="space-y-6">
            <AssetForm onCreateAsset={handleCreateAsset} />
            <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Tags size={16} className="text-[#2f6fed]" aria-hidden="true" />
                数据结构
              </div>
              <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`type KnowledgeAsset = {
  id: string
  title: string
  content: string
  tags: string[]
}`}
              </pre>
            </section>
            <AssetList assets={assets} />
          </aside>
        </div>
      </main>
    </div>
  );
}
