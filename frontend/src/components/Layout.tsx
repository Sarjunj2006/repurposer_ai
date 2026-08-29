import { type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-ink text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <h1 className="font-display text-lg font-semibold">RepurposeAI</h1>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          <Link
            to="/dashboard"
            className="block px-3 py-2 rounded-md text-sm text-white/80 hover:bg-white/10 hover:text-white transition"
          >
            Content
          </Link>
          <Link
            to="/style-profile"
            className="block px-3 py-2 rounded-md text-sm text-white/80 hover:bg-white/10 hover:text-white transition"
          >
            Brand voice
          </Link>
          <Link
            to="/brand-documents"
            className="block px-3 py-2 rounded-md text-sm text-white/80 hover:bg-white/10 hover:text-white transition"
          >
            Brand documents
          </Link>
        </nav>
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 rounded-md text-sm text-white/60 hover:bg-white/10 hover:text-white transition"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 bg-paper overflow-y-auto">{children}</main>
    </div>
  );
}