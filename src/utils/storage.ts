import { defaultAssets } from "../data/defaultAssets";
import type { KnowledgeAsset } from "../types";

const STORAGE_KEY = "knowledge-agent-workbench-assets";

function isKnowledgeAsset(value: unknown): value is KnowledgeAsset {
  const asset = value as KnowledgeAsset;

  return (
    typeof asset?.id === "string" &&
    typeof asset?.title === "string" &&
    typeof asset?.content === "string" &&
    Array.isArray(asset?.tags) &&
    typeof asset?.createdAt === "string" &&
    typeof asset?.updatedAt === "string"
  );
}

export function loadAssets(): KnowledgeAsset[] {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return defaultAssets;
    }

    const parsedValue: unknown = JSON.parse(rawValue);

    if (Array.isArray(parsedValue) && parsedValue.every(isKnowledgeAsset)) {
      return parsedValue;
    }

    return defaultAssets;
  } catch {
    return defaultAssets;
  }
}

export function saveAssets(assets: KnowledgeAsset[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
}
