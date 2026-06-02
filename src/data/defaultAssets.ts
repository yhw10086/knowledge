import type { KnowledgeAsset } from "../types";

export const defaultAssets: KnowledgeAsset[] = [
  {
    id: "asset-aios-platform",
    title: "AIOS 平台介绍",
    content:
      "AIOS 是一个面向企业的智能体操作平台，支持知识库、工具调用、工作流编排、多智能体协作和统一权限管理。平台目标是帮助团队把分散知识、业务流程和 AI Agent 能力整合到同一个工作台。",
    tags: ["AIOS", "Agent", "知识库", "工具调用"],
    createdAt: "2026-06-02T09:00:00.000Z",
    updatedAt: "2026-06-02T09:00:00.000Z"
  },
  {
    id: "asset-knowledge-base",
    title: "数字资产知识库",
    content:
      "数字资产知识库用于沉淀企业文档、业务流程、销售资料、产品说明和项目经验。知识资产需要具备标题、正文内容、标签、更新时间和可检索字段，便于后续接入向量数据库或权限系统。",
    tags: ["知识资产", "检索", "业务流程", "文档"],
    createdAt: "2026-06-02T09:05:00.000Z",
    updatedAt: "2026-06-02T09:05:00.000Z"
  },
  {
    id: "asset-agent-workflow",
    title: "Agent 工作流",
    content:
      "Agent 可以通过任务拆解、上下文记忆、知识检索和工具调用生成结果。一个可解释的 Agent 问答链路应该展示用户问题、命中的知识资产、相似度分数、引用来源和最终答案。",
    tags: ["Agent Trace", "工作流", "上下文", "可解释性"],
    createdAt: "2026-06-02T09:10:00.000Z",
    updatedAt: "2026-06-02T09:10:00.000Z"
  }
];
