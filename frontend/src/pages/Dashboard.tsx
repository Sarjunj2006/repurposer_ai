import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import ChannelPill from "../components/ChannelPill";
import { api, type ContentItem, type AssetItem } from "../api/endpoints";
import { useToast } from "../context/ToastContext";

const CHANNELS = ["tweet", "linkedin", "email", "instagram", "facebook", "tiktok", "youtube", "pinterest"];
const CHANNEL_LABELS: Record<string, string> = {
  tweet: "X (Twitter)",
  linkedin: "LinkedIn",
  email: "Email newsletter",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
  pinterest: "Pinterest",
};

const STYLES = [
  { id: "professional", label: "Professional", emoji: "💼" },
  { id: "casual", label: "Casual", emoji: "👋" },
  { id: "witty", label: "Witty", emoji: "🙃" },
  { id: "authoritative", label: "Authoritative", emoji: "📚" },
  { id: "friendly", label: "Friendly", emoji: "🌟" },
];

const LENGTHS = [
  { id: "short", label: "Shorter" },
  { id: "standard", label: "Standard" },
  { id: "long", label: "Longer" },
];

const VARIATIONS = [1, 3, 5];

export default function Dashboard() {
  const [contentList, setContentList] = useState<ContentItem[]>([]);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(null);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [newText, setNewText] = useState("");
  const [uploading, setUploading] = useState(false);

  const [channel, setChannel] = useState("linkedin");
  const [writingStyle, setWritingStyle] = useState("professional");
  const [length, setLength] = useState("short");
  const [variations, setVariations] = useState(1);
  const [useEmojis, setUseEmojis] = useState(true);
  const [useHashtags, setUseHashtags] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);

  const { showToast } = useToast();

  useEffect(() => {
    loadContent();
  }, []);

  async function loadContent() {
    const res = await api.listContent();
    setContentList(res.data);
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!newText.trim()) return;
    setUploading(true);
    try {
      const res = await api.uploadContent(newText);
      setNewText("");
      await loadContent();
      setSelectedContentId(res.data.content_id);
      setAssets([]);
      showToast("Content added");
    } catch {
      showToast("Couldn't add content. Try again.", "error");
    } finally {
      setUploading(false);
    }
  }

  function toggleChannel(_channel: string) {
    // retained for compatibility with earlier multi-select flow if reintroduced
  }

  function buildInstructions() {
    const parts: string[] = [];
    parts.push(`write in a ${writingStyle} style`);
    if (length === "short") parts.push("keep it noticeably shorter and punchier than usual");
    if (length === "long") parts.push("give it a bit more depth and detail than usual");
    parts.push(useEmojis ? "use emojis naturally" : "do not use any emojis");
    parts.push(useHashtags ? "include relevant hashtags" : "do not include hashtags");
    return parts.join("; ");
  }

  async function handleGenerate() {
    if (!selectedContentId) return;
    setGenerating(true);
    try {
      const calls = Array.from({ length: variations }, () =>
        api.generateAssets(selectedContentId, [channel])
      );
      const results = await Promise.all(calls);
      const newAssets = results.flatMap((r) => r.data);
      setAssets((prev) => [...newAssets, ...prev]);
      showToast(`${newAssets.length} post${newAssets.length > 1 ? "s" : ""} generated`);
    } catch {
      showToast("Generation failed. Try again.", "error");
    } finally {
      setGenerating(false);
    }
  }

  function startEdit(asset: AssetItem) {
    setEditingAssetId(asset.asset_id);
    setEditBody(asset.body);
  }

  async function saveEdit(assetId: string) {
    try {
      const res = await api.updateAsset(assetId, { body: editBody });
      setAssets((prev) => prev.map((a) => (a.asset_id === assetId ? res.data : a)));
      setEditingAssetId(null);
      showToast("Changes saved");
    } catch {
      showToast("Couldn't save changes. Try again.", "error");
    }
  }

  async function handleApprove(assetId: string) {
    try {
      const res = await api.updateAsset(assetId, { status: "approved" });
      setAssets((prev) => prev.map((a) => (a.asset_id === assetId ? res.data : a)));
      showToast("Post approved");
    } catch {
      showToast("Couldn't approve post. Try again.", "error");
    }
  }

  async function handleDelete(assetId: string) {
    try {
      await api.deleteAsset(assetId);
      setAssets((prev) => prev.filter((a) => a.asset_id !== assetId));
      showToast("Post removed");
    } catch {
      showToast("Couldn't remove post. Try again.", "error");
    }
  }

  async function handleRegenerate(assetId: string) {
    setRegeneratingId(assetId);
    try {
      const res = await api.regenerateAsset(assetId, buildInstructions());
      setAssets((prev) => prev.map((a) => (a.asset_id === assetId ? res.data : a)));
      showToast("Post regenerated");
    } catch {
      showToast("Regeneration failed. Try again.", "error");
    } finally {
      setRegeneratingId(null);
    }
  }

  const selectedContent = contentList.find((c) => c.content_id === selectedContentId);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-8 py-10">
        <div className="mb-8">
          <p className="text-xs font-medium text-primary uppercase tracking-wide mb-2">
            Content workspace
          </p>
          <h2 className="text-3xl font-semibold text-ink mb-2">
            Turn one piece of content into every channel
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left: add content + history */}
          <div className="col-span-1 space-y-6">
            <div className="bg-white border border-border rounded-xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-ink mb-1">Add source content</h3>
              <p className="text-xs text-muted mb-3">Paste a blog post or transcript.</p>
              <form onSubmit={handleUpload} className="space-y-3">
                <textarea
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Paste your blog post or transcript here…"
                  rows={5}
                  className="w-full px-3 py-2 border border-border rounded-md bg-white text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                />
                <button
                  type="submit"
                  disabled={uploading || !newText.trim()}
                  className="w-full bg-primary text-white text-sm font-medium py-2 rounded-md hover:bg-primary/90 transition disabled:opacity-50"
                >
                  {uploading ? "Uploading…" : "Add content"}
                </button>
              </form>
            </div>

            <div className="bg-white border border-border rounded-xl p-5 shadow-sm">
              <button
                onClick={() => setHistoryOpen((v) => !v)}
                className="w-full flex items-center justify-between text-sm font-semibold text-ink"
              >
                <span>History {contentList.length > 0 && `(${contentList.length})`}</span>
                <span className={`text-muted transition-transform ${historyOpen ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </button>

              {historyOpen && (
                <div className="mt-3 space-y-2 max-h-[520px] overflow-y-auto">
                  {contentList.length === 0 ? (
                    <p className="text-sm text-muted">No content yet — add your first piece above.</p>
                  ) : (
                    contentList.map((c) => (
                      <button
                        key={c.content_id}
                        onClick={() => {
                          setSelectedContentId(c.content_id);
                          setAssets([]);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-md text-sm border transition ${
                          selectedContentId === c.content_id
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <p className="text-ink line-clamp-2">{c.raw_text.slice(0, 90)}…</p>
                        <p className="text-xs text-muted mt-1">
                          {new Date(c.uploaded_at).toLocaleDateString()}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: generation panel + results */}
          <div className="col-span-2 space-y-6">
            {!selectedContentId ? (
              <div className="bg-white border border-dashed border-border rounded-xl p-16 text-center">
                <p className="text-sm text-muted">
                  Select a piece of content from History, or add a new one on the left.
                </p>
              </div>
            ) : (
              <>
                <div className="bg-white border border-border rounded-2xl shadow-sm overflow-hidden">
                  <div className="grid grid-cols-[240px_1fr]">
                    {/* Settings panel */}
                    <div className="border-r border-border p-6 space-y-6">
                      <div>
                        <label className="block text-xs font-medium text-muted mb-2">
                          Social channel
                        </label>
                        <select
                          value={channel}
                          onChange={(e) => setChannel(e.target.value)}
                          className="w-full px-3 py-2.5 border border-border rounded-md bg-white text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary cursor-pointer"
                        >
                          {CHANNELS.map((c) => (
                            <option key={c} value={c}>
                              {CHANNEL_LABELS[c]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-muted mb-2">
                          Writing style
                        </label>
                        <select
                          value={writingStyle}
                          onChange={(e) => setWritingStyle(e.target.value)}
                          className="w-full px-3 py-2.5 border border-border rounded-md bg-white text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary cursor-pointer"
                        >
                          {STYLES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.emoji} {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-muted mb-2">
                          Post length
                        </label>
                        <div className="flex flex-col gap-2">
                          {LENGTHS.map((l) => (
                            <label
                              key={l.id}
                              className="flex items-center gap-2 text-sm text-ink cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="length"
                                checked={length === l.id}
                                onChange={() => setLength(l.id)}
                                className="accent-primary w-4 h-4"
                              />
                              {l.label}
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-muted mb-2">
                          Number of variations
                        </label>
                        <div className="flex gap-2">
                          {VARIATIONS.map((v) => (
                            <button
                              key={v}
                              onClick={() => setVariations(v)}
                              className={`flex-1 py-1.5 rounded-md text-sm border transition ${
                                variations === v
                                  ? "border-primary bg-primary/5 text-primary font-medium"
                                  : "border-border text-muted hover:border-primary/40"
                              }`}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-border">
                        <label className="flex items-center justify-between cursor-pointer">
                          <span className="text-sm text-ink">Use emojis</span>
                          <input
                            type="checkbox"
                            checked={useEmojis}
                            onChange={(e) => setUseEmojis(e.target.checked)}
                            className="accent-primary w-4 h-4"
                          />
                        </label>
                        <label className="flex items-center justify-between cursor-pointer">
                          <span className="text-sm text-ink">Use hashtags</span>
                          <input
                            type="checkbox"
                            checked={useHashtags}
                            onChange={(e) => setUseHashtags(e.target.checked)}
                            className="accent-primary w-4 h-4"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Preview / generate panel */}
                    <div className="p-6 flex flex-col">
                      <h3 className="text-base font-semibold text-ink mb-1">
                        Turn this content into a {CHANNEL_LABELS[channel]} post
                      </h3>
                      <p className="text-xs text-muted mb-4 line-clamp-2">
                        Source: "{selectedContent?.raw_text.slice(0, 120)}…"
                      </p>
                      <div className="flex-1 bg-paper border border-border rounded-lg p-4 mb-4 min-h-[140px]">
                        <p className="text-sm text-muted line-clamp-6 whitespace-pre-wrap">
                          {selectedContent?.raw_text}
                        </p>
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={handleGenerate}
                          disabled={generating}
                          className="bg-primary text-white text-sm font-medium px-5 py-2.5 rounded-md hover:bg-primary/90 transition disabled:opacity-50 flex items-center gap-2"
                        >
                          {generating && (
                            <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          )}
                          {generating ? "Generating…" : "✨ Generate post"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {assets.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-ink">Generated posts</h3>
                    {assets.map((asset) => (
                      <div
                        key={asset.asset_id}
                        className="bg-white border border-border rounded-xl p-5 shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <ChannelPill channel={asset.channel} />
                            <span
                              className={`text-xs font-medium ${
                                asset.status === "approved" ? "text-accent" : "text-muted"
                              }`}
                            >
                              {asset.status}
                            </span>
                          </div>
                          <div className="flex gap-3">
                            {editingAssetId === asset.asset_id ? (
                              <button
                                onClick={() => saveEdit(asset.asset_id)}
                                className="text-xs font-medium text-primary"
                              >
                                Save
                              </button>
                            ) : (
                              <button
                                onClick={() => startEdit(asset)}
                                className="text-xs font-medium text-muted hover:text-ink"
                              >
                                Edit
                              </button>
                            )}
                            <button
                              onClick={() => handleRegenerate(asset.asset_id)}
                              disabled={regeneratingId === asset.asset_id}
                              className="text-xs font-medium text-muted hover:text-ink disabled:opacity-50"
                            >
                              {regeneratingId === asset.asset_id ? "Regenerating…" : "Regenerate"}
                            </button>
                            {asset.status !== "approved" && (
                              <button
                                onClick={() => handleApprove(asset.asset_id)}
                                className="text-xs font-medium text-accent"
                              >
                                Approve
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(asset.asset_id)}
                              className="text-xs font-medium text-red-500 hover:text-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        {editingAssetId === asset.asset_id ? (
                          <textarea
                            value={editBody}
                            onChange={(e) => setEditBody(e.target.value)}
                            rows={6}
                            className="w-full px-3 py-2 border border-border rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                        ) : (
                          <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">
                            {asset.body}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}