import client from "./client";

export interface ContentItem {
  content_id: string;
  type: string;
  raw_text: string;
  uploaded_at: string;
}

export interface AssetItem {
  asset_id: string;
  content_id: string;
  channel: string;
  status: string;
  body: string;
  created_at: string;
}

export const api = {
  uploadContent: (raw_text: string, type: string = "blog_post") =>
    client.post<ContentItem>("/api/content/upload", { raw_text, type }),

  listContent: () => client.get<ContentItem[]>("/api/content"),

  generateAssets: (contentId: string, channels: string[]) =>
    client.post<AssetItem[]>(`/api/content/${contentId}/generate`, { channels }),

  getCalendar: () => client.get("/api/calendar"),

  updateAsset: (assetId: string, payload: { body?: string; status?: string }) =>
    client.patch<AssetItem>(`/api/assets/${assetId}`, payload),

  regenerateAsset: (assetId: string, custom_instructions?: string) =>
    client.post<AssetItem>(`/api/assets/${assetId}/regenerate`, { custom_instructions }),

  deleteAsset: (assetId: string) => client.delete(`/api/assets/${assetId}`),

  getStyleProfile: () => client.get("/api/style-profile"),

  saveStyleProfile: (payload: { tone: string; vocabulary_rules: string; formatting_rules: string }) =>
    client.post("/api/style-profile", payload),

  listBrandDocuments: () => client.get("/api/brand-documents"),

  uploadBrandDocument: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return client.post("/api/brand-documents/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};