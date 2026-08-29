import { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";
import { api } from "../api/endpoints";
import { useToast } from "../context/ToastContext";

interface BrandDoc {
  doc_id: string;
  filename: string;
  uploaded_at: string;
}

export default function BrandDocuments() {
  const [docs, setDocs] = useState<BrandDoc[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadDocs();
  }, []);

  async function loadDocs() {
    const res = await api.listBrandDocuments();
    setDocs(res.data);
    setLoading(false);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await api.uploadBrandDocument(file);
      await loadDocs();
      showToast(`${file.name} uploaded`);
    } catch {
      showToast("Upload failed. Try a different file.", "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-8 py-8">
        <h2 className="text-2xl font-semibold text-ink mb-1">Brand documents</h2>
        <p className="text-muted text-sm mb-8">
          Upload brand guidelines, tone-of-voice docs, or past high-performing posts. RepurposeAI
          retrieves relevant excerpts from these when generating content, so real brand facts show
          up instead of generic placeholders.
        </p>

        <div className="bg-white border border-border rounded-lg p-6 mb-6">
          <h3 className="text-sm font-medium text-ink mb-3">Upload a document</h3>
          <p className="text-xs text-muted mb-3">Supports .pdf, .docx, and .txt files.</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            disabled={uploading}
            className="block w-full text-sm text-ink file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-primary file:text-white file:text-sm file:font-medium hover:file:bg-primary/90 file:cursor-pointer disabled:opacity-50"
          />
          {uploading && <p className="text-sm text-muted mt-2">Processing and embedding…</p>}
        </div>

        <div className="bg-white border border-border rounded-lg p-4">
          <h3 className="text-sm font-medium text-ink mb-3">Uploaded documents</h3>
          {loading ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : docs.length === 0 ? (
            <p className="text-sm text-muted">No brand documents yet — upload one above.</p>
          ) : (
            <div className="space-y-2">
              {docs.map((doc) => (
                <div
                  key={doc.doc_id}
                  className="flex items-center justify-between px-3 py-2 border border-border rounded-md"
                >
                  <span className="text-sm text-ink">{doc.filename}</span>
                  <span className="text-xs text-muted font-mono">
                    {new Date(doc.uploaded_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}