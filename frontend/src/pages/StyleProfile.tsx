import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { api } from "../api/endpoints";
import { useToast } from "../context/ToastContext";

const TONE_OPTIONS = ["professional", "witty", "casual", "authoritative", "friendly"];

export default function StyleProfile() {
  const [tone, setTone] = useState("professional");
  const [vocabularyRules, setVocabularyRules] = useState("");
  const [formattingRules, setFormattingRules] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.getStyleProfile().then((res) => {
      setTone(res.data.tone);
      setVocabularyRules(res.data.vocabulary_rules);
      setFormattingRules(res.data.formatting_rules);
      setLoading(false);
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.saveStyleProfile({
        tone,
        vocabulary_rules: vocabularyRules,
        formatting_rules: formattingRules,
      });
      showToast("Brand voice saved");
    } catch {
      showToast("Couldn't save changes. Try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="mb-6">
          <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1">
            Workspace settings
          </p>
          <h2 className="text-xl font-semibold text-ink mb-1">Brand voice</h2>
          <p className="text-sm text-muted max-w-md">
            Applied to every asset generated for your workspace.
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : (
          <form onSubmit={handleSave}>
            <div className="bg-white border border-border rounded-xl overflow-hidden">
              <div className="p-5 border-b border-border">
                <label className="block text-sm font-medium text-ink mb-2.5">Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-56 px-3 py-2 border border-border rounded-md bg-white text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary cursor-pointer"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-5 border-b border-border">
                <label className="block text-sm font-medium text-ink mb-1">
                  Vocabulary preferences
                </label>
                <p className="text-xs text-muted mb-2.5">
                  Words or phrases to use or avoid, and signature phrases your brand uses.
                </p>
                <textarea
                  value={vocabularyRules}
                  onChange={(e) => setVocabularyRules(e.target.value)}
                  rows={3}
                  placeholder="e.g. avoid corporate jargon, use contractions, sign off as..."
                  className="w-full px-3 py-2 border border-border rounded-md bg-paper text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                />
              </div>

              <div className="p-5">
                <label className="block text-sm font-medium text-ink mb-1">
                  Formatting preferences
                </label>
                <p className="text-xs text-muted mb-2.5">
                  Per-channel rules — spacing, emoji usage, hashtag style.
                </p>
                <textarea
                  value={formattingRules}
                  onChange={(e) => setFormattingRules(e.target.value)}
                  rows={3}
                  placeholder="e.g. short paragraphs, one emoji max per LinkedIn post..."
                  className="w-full px-3 py-2 border border-border rounded-md bg-paper text-ink text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-5">
              <button
                type="submit"
                disabled={saving}
                className="bg-ink text-white text-sm font-medium px-5 py-2 rounded-md hover:bg-ink/90 transition disabled:opacity-50 flex items-center gap-2"
              >
                {saving && (
                  <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}