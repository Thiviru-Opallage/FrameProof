import Link from "next/link";
import { LayoutGrid, ClipboardCheck, FolderOpen, BookOpen, ChevronRight } from "lucide-react";

export function AppShell({
  children,
  title,
  section = "Tasks",
}: {
  children: React.ReactNode;
  title: string;
  section?: string;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="logo" href="/">
          <span className="logo-mark">F</span> FrameProof
        </Link>
        <nav>
          <div className="nav-label">Workspace</div>
          <div className="nav-links">
            <Link className="nav-link active" href="/">
              <LayoutGrid /> Overview
            </Link>
            <Link className="nav-link" href="/#tasks">
              <FolderOpen /> Task library
            </Link>
            <Link className="nav-link" href="/tasks/filter-panel/review">
              <ClipboardCheck /> Latest review
            </Link>
          </div>
        </nav>
        <nav>
          <div className="nav-label">Resources</div>
          <div className="nav-links">
            <Link className="nav-link" href="/tasks/filter-panel">
              <BookOpen /> How checks work
            </Link>
          </div>
        </nav>
        <div className="sidebar-bottom">
          <strong>Fixture suite · v1</strong>Three owned tasks, two variants each
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <Link href="/">Workspace</Link>
            <ChevronRight size={14} />
            <span>{section}</span>
            <ChevronRight size={14} />
            <strong>{title}</strong>
          </div>
          <div className="topbar-right">
            <span className="live-dot" /> Local fixture suite
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
