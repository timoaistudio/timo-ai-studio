"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

type Project = { id: string; title?: string | null; name?: string | null; status?: string | null; created_at?: string | null };

export default function DashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [email, setEmail] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.replace("/login?next=/dashboard"); return; }
      if (!active) return;
      setEmail(session.user.email ?? "");
      const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (!active) return;
      if (error) setMessage("Projects could not be loaded: " + error.message);
      else setProjects((data ?? []) as Project[]);
      setLoading(false);
    }
    load();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
      else setEmail(session.user.email ?? "");
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [router, supabase]);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setCreating(true); setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    const { data, error } = await supabase.from("projects").insert({ user_id: user.id, title: cleanTitle }).select("*").single();
    if (error) setMessage("Could not save project: " + error.message);
    else { setProjects((old) => [data as Project, ...old]); setTitle(""); setMessage("Project saved successfully."); }
    setCreating(false);
  }

  async function signOut() { await supabase.auth.signOut(); router.replace("/"); }

  if (loading) return <main className="dashboard-loading">Loading your studio...</main>;

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link className="brand dashboard-brand" href="/"><span className="brand-mark">T</span><span>TIMO <b>AI STUDIO</b></span></Link>
        <div className="sidebar-label">WORKSPACE</div>
        <a className="sidebar-link selected" href="/dashboard">▦　Dashboard</a>
        <a className="sidebar-link" href="#projects">▤　My Projects</a>
        <a className="sidebar-link" href="#characters">◉　Character Library</a>
        <a className="sidebar-link" href="/studio">▶　Video Studio</a>
        <div className="sidebar-label sidebar-label-lower">ACCOUNT</div>
        <a className="sidebar-link" href="#credits">◇　Credits & Plans</a>
        <button className="sidebar-link dashboard-signout" onClick={signOut}>↗　Sign out</button>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-topbar"><span>WORKSPACE / Dashboard</span><span>{email}</span></header>
        <div className="dashboard-content">
          <section className="dashboard-welcome"><div><div className="eyebrow">YOUR CREATIVE SPACE</div><h1>Welcome to your studio.</h1><p>Your next story starts with one idea. Create a project and build it scene by scene.</p></div><span className="dashboard-welcome-mark">T</span></section>
          <div className="dashboard-stats">
            <article className="dashboard-stat"><span>YOUR PROJECTS</span><strong>{projects.length}</strong><small>Saved in your workspace</small></article>
            <article className="dashboard-stat"><span>CHARACTERS</span><strong>—</strong><small>Character library coming next</small></article>
            <article className="dashboard-stat"><span>VIDEO CREDITS</span><strong>Demo</strong><small>AI generation not connected yet</small></article>
          </div>
          <section className="dashboard-panel" id="projects">
            <div className="dashboard-panel-heading"><div><div className="eyebrow">YOUR WORK</div><h2>My projects</h2><p>Keep your movie ideas organised.</p></div><span className="project-count">{projects.length} PROJECTS</span></div>
            <form className="new-project-form" onSubmit={createProject}><label htmlFor="project-title">Start a new movie project</label><div className="new-project-row"><input id="project-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. My First Nollywood Comedy" maxLength={100} required/><button className="button button-primary" type="submit" disabled={creating}>{creating ? "Saving..." : "+ Create project"}</button></div></form>
            {message && <p className="dashboard-message" role="status">{message}</p>}
            {projects.length ? <div className="project-grid">{projects.map((p) => <article className="project-card" key={p.id}><div className="project-card-art">✦<small>FILM PROJECT</small></div><div className="project-card-info"><b>{p.title || p.name || "Untitled project"}</b><small>{p.status || "Planning"} · {p.created_at ? new Date(p.created_at).toLocaleDateString() : "Recently created"}</small></div></article>)}</div> : <div className="empty-projects"><div className="empty-project-icon">✧</div><b>Your first movie begins here.</b><p>Create a project above to organise your story.</p></div>}
          </section>
          <div className="dashboard-next-grid">
            <article className="dashboard-feature-card" id="characters"><span>◉</span><div><b>Character Library</b><p>Save character reference images for consistent scenes.</p><small>COMING NEXT</small></div></article>
            <a className="dashboard-feature-card" id="video-studio" href="/studio"><span>▶</span><div><b>Open Demo Studio</b><p>Write a prompt, add character references and create a storyboard preview.</p><small>OPEN DEMO STUDIO →</small></div></a>
          </div>
          <footer className="dashboard-footer">TIMO AI STUDIO · Your story. Your movie. Your imagination.</footer>
        </div>
      </section>
    </main>
  );
}
