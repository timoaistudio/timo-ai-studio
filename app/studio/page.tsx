"use client";

import Link from "next/link";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

type CharacterImage = { name: string; url: string; fileName: string };
type Scene = { title: string; description: string; camera: string; seconds: number };

const styles = ["Cinematic Nollywood", "Photorealistic drama", "Comedy skit", "Documentary", "Animation"];
const ratios = ["16:9", "9:16", "1:1"];
const durations = [5, 10, 15, 30];

function makeScenes(prompt: string, duration: number, visualStyle: string): Scene[] {
  const clean = prompt.trim().replace(/\s+/g, " ");
  const parts = clean.split(/(?<=[.!?])\s+|\s+(?:then|after that|meanwhile)\s+/i).filter(Boolean);
  const count = Math.min(4, Math.max(2, parts.length));
  const descriptions = Array.from({ length: count }, (_, i) => {
    const source = parts[i] || parts[parts.length - 1] || clean;
    return source.charAt(0).toUpperCase() + source.slice(1);
  });
  const labels = ["Opening shot", "The moment", "The reaction", "Closing shot"];
  const cameras = ["Wide establishing shot", "Medium character shot", "Close-up reaction", "Cinematic closing frame"];
  const each = Math.max(2, Math.round(duration / count));
  return descriptions.map((description, i) => ({
    title: labels[i] || `Scene ${i + 1}`,
    description: `${description}. Visual direction: ${visualStyle.toLowerCase()}, consistent characters, natural movement and believable lighting.`,
    camera: cameras[i] || "Cinematic medium shot",
    seconds: each,
  }));
}

export default function StudioPage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [ratio, setRatio] = useState("16:9");
  const [duration, setDuration] = useState(15);
  const [visualStyle, setVisualStyle] = useState(styles[0]);
  const [characters, setCharacters] = useState<(CharacterImage | null)[]>([null, null, null]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [message, setMessage] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!alive) return;
      if (!session) router.replace("/login?next=/studio");
      else { setEmail(session.user.email ?? ""); setChecking(false); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login?next=/studio");
      else setEmail(session.user.email ?? "");
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [router, supabase]);

  useEffect(() => () => {
    characters.forEach((item) => { if (item?.url) URL.revokeObjectURL(item.url); });
  }, [characters]);

  function addCharacter(index: number, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessage("Please choose an image file."); return; }
    if (file.size > 8 * 1024 * 1024) { setMessage("Each character image must be 8 MB or smaller."); event.target.value = ""; return; }
    setCharacters((old) => {
      const next = [...old];
      if (next[index]?.url) URL.revokeObjectURL(next[index]!.url);
      next[index] = { name: file.name.replace(/\.[^.]+$/, ""), fileName: file.name, url: URL.createObjectURL(file) };
      return next;
    });
    setMessage("Character reference added. It is a temporary preview on this device.");
    event.target.value = "";
  }

  function removeCharacter(index: number) {
    setCharacters((old) => {
      const next = [...old];
      if (next[index]?.url) URL.revokeObjectURL(next[index]!.url);
      next[index] = null;
      return next;
    });
  }

  function generateDemo() {
    if (prompt.trim().length < 20) { setMessage("Please enter a story prompt of at least 20 characters."); return; }
    setGenerating(true); setMessage("");
    window.setTimeout(() => {
      setScenes(makeScenes(prompt, duration, visualStyle));
      setGenerating(false);
      setMessage("Your storyboard preview is ready. No video was generated and no credits were used.");
    }, 450);
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (checking) return <main className="studio-loading">Opening your studio...</main>;

  return (
    <main className="studio-shell">
      <header className="studio-topbar">
        <Link className="studio-brand" href="/"><span className="studio-brand-mark">T</span><span>TIMO <b>AI STUDIO</b></span></Link>
        <nav><Link href="/dashboard">Dashboard</Link><span className="studio-user">{email}</span><button onClick={signOut}>Sign out</button></nav>
      </header>

      <section className="studio-heading">
        <div><div className="studio-eyebrow">CREATIVE WORKSPACE / VIDEO STUDIO</div><h1>Build your story, <em>scene by scene.</em></h1><p>Shape your idea, add character references and create a storyboard before connecting a video-generation engine.</p></div>
        <span className="studio-demo-badge">FREE DEMO MODE</span>
      </section>

      <div className="studio-layout">
        <section className="studio-editor">
          <div className="studio-section-title"><span>01</span><div><h2>Project details</h2><p>Give your film idea a name.</p></div></div>
          <label className="studio-label" htmlFor="studio-title">PROJECT TITLE</label>
          <input id="studio-title" className="studio-input" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="e.g. The Wedding Surprise" maxLength={100} />

          <div className="studio-divider" />
          <div className="studio-section-title"><span>02</span><div><h2>Your story prompt</h2><p>Describe what should happen in your video.</p></div></div>
          <label className="studio-label" htmlFor="studio-prompt">STORY DESCRIPTION</label>
          <textarea id="studio-prompt" className="studio-textarea" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Example: A stylish man in a yellow suit arrives late at a family gathering. His wife confronts him playfully, and the whole room bursts into laughter. Keep the same characters and outfits throughout..." maxLength={3000} />
          <div className="studio-counter">{prompt.length}/3000 characters</div>

          <div className="studio-divider" />
          <div className="studio-section-title"><span>03</span><div><h2>Character references</h2><p>Add up to three images to guide your future scenes.</p></div></div>
          <div className="studio-character-grid">
            {characters.map((character, index) => (
              <div className="studio-character" key={index}>
                {character ? <><img src={character.url} alt={character.fileName} /><button className="studio-remove" type="button" onClick={() => removeCharacter(index)} aria-label="Remove character image">×</button><small>{character.fileName}</small></> :
                  <label className="studio-upload"><input type="file" accept="image/*" onChange={(e) => addCharacter(index, e)} /><span>＋</span><b>Character {index + 1}</b><small>Add reference photo</small></label>}
              </div>
            ))}
          </div>
          <p className="studio-hint">Images are previewed locally on this device only. They are not uploaded or saved yet.</p>

          <div className="studio-divider" />
          <div className="studio-section-title"><span>04</span><div><h2>Scene settings</h2><p>Choose the format and visual direction.</p></div></div>
          <div className="studio-settings-grid">
            <div><label className="studio-label">ASPECT RATIO</label><div className="studio-choice-row">{ratios.map((item) => <button type="button" key={item} className={ratio === item ? "studio-choice active" : "studio-choice"} onClick={() => setRatio(item)}>{item}</button>)}</div></div>
            <div><label className="studio-label" htmlFor="studio-duration">VIDEO DURATION</label><select id="studio-duration" className="studio-input" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>{durations.map((n) => <option value={n} key={n}>{n} seconds</option>)}</select></div>
            <div className="studio-style-field"><label className="studio-label" htmlFor="studio-style">VISUAL STYLE</label><select id="studio-style" className="studio-input" value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)}>{styles.map((item) => <option key={item}>{item}</option>)}</select></div>
          </div>
          <button className="studio-generate" type="button" onClick={generateDemo} disabled={generating}>{generating ? "Building your storyboard..." : "✦  Generate storyboard preview"}</button>
          <p className="studio-no-charge">Demo mode · No payment · No AI credits used</p>
          {message && <p className="studio-message" role="status">{message}</p>}
        </section>

        <aside className="studio-output">
          <div className="studio-output-head"><div><span className="studio-label">YOUR CREATION</span><h2>{projectTitle.trim() || "Untitled film"}</h2></div><span className="studio-output-pill">STORYBOARD</span></div>
          {scenes.length === 0 ? <div className="studio-empty"><div className="studio-empty-icon">✧</div><h3>Your scenes will appear here.</h3><p>Write your story prompt and select Generate storyboard preview to see a scene-by-scene plan.</p><div className="studio-empty-lines"><i /><i /><i /></div></div> :
            <div className="studio-scenes"><div className="studio-result-note">DEMO STORYBOARD · NOT A VIDEO FILE</div>{scenes.map((scene, index) => <article className="studio-scene-card" key={index}><div className="studio-scene-visual"><span>SCENE {String(index + 1).padStart(2, "0")}</span><b>✦</b><small>{ratio} · {scene.seconds}s</small></div><div className="studio-scene-copy"><h3>{scene.title}</h3><p>{scene.description}</p><small>CAMERA · {scene.camera}</small></div></article>)}<div className="studio-result-footer">Character references attached: {characters.filter(Boolean).length} · {visualStyle} · {duration}s total target</div></div>}
          <div className="studio-engine-note"><span>ⓘ</span><p><b>AI video engine not connected yet.</b><br />This demo creates a written storyboard only. Real video generation will be added after the provider and costs are tested.</p></div>
        </aside>
      </div>
      <footer className="studio-footer">TIMO AI STUDIO <span>YOUR STORY. YOUR MOVIE.</span></footer>

      <style jsx global>{`
        .studio-shell{min-height:100vh;background:#080d16;color:#f4f7fc;padding:0 0 30px;font-family:Arial,sans-serif}
        .studio-topbar{height:72px;padding:0 max(24px,calc((100vw - 1200px)/2));display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);background:#0b111c}
        .studio-brand{display:flex;align-items:center;gap:10px;color:#f4f7fc;font-size:13px;font-weight:700;letter-spacing:.05em;text-decoration:none}.studio-brand b{color:#8fc2ff}.studio-brand-mark{width:32px;height:32px;display:grid;place-items:center;border-radius:9px;background:#8fc2ff;color:#07101d;font-size:20px}
        .studio-topbar nav{display:flex;align-items:center;gap:22px}.studio-topbar nav a,.studio-topbar nav button{color:#bdc9d9;font-size:11px;text-decoration:none;background:none;border:0;cursor:pointer}.studio-user{color:#8393a9;font-size:10px}
        .studio-heading{width:min(1200px,calc(100% - 48px));margin:48px auto 28px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px}.studio-eyebrow,.studio-label{font-size:9px;letter-spacing:.15em;color:#8fc2ff;font-weight:700}.studio-heading h1{font-size:clamp(32px,5vw,53px);letter-spacing:-.045em;margin:13px 0}.studio-heading h1 em{color:#8fc2ff;font-style:normal}.studio-heading p{max-width:650px;color:#9aa8bb;font-size:13px;line-height:1.7;margin:0}.studio-demo-badge,.studio-output-pill{border:1px solid rgba(143,194,255,.35);border-radius:6px;color:#9dcaff;padding:9px 11px;font-size:9px;letter-spacing:.1em;white-space:nowrap}
        .studio-layout{width:min(1200px,calc(100% - 48px));margin:auto;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,.9fr);gap:18px;align-items:start}.studio-editor,.studio-output{background:#0f1723;border:1px solid rgba(255,255,255,.1);border-radius:13px;padding:24px;min-width:0}.studio-section-title{display:flex;gap:13px;align-items:flex-start;margin-bottom:20px}.studio-section-title>span{font-size:10px;color:#8fc2ff;border:1px solid rgba(143,194,255,.35);border-radius:6px;padding:6px 7px}.studio-section-title h2,.studio-output-head h2{font-size:17px;margin:0 0 5px}.studio-section-title p{font-size:11px;color:#8796aa;margin:0}.studio-label{display:block;margin:0 0 8px}.studio-input,.studio-textarea{width:100%;border:1px solid rgba(255,255,255,.13);border-radius:8px;background:#080e18;color:#f4f7fc;padding:13px;font:inherit;font-size:12px;outline:none}.studio-input:focus,.studio-textarea:focus{border-color:#8fc2ff}.studio-textarea{min-height:132px;resize:vertical;line-height:1.6}.studio-counter{text-align:right;color:#6f8096;font-size:9px;margin-top:6px}.studio-divider{height:1px;background:rgba(255,255,255,.09);margin:25px 0}.studio-character-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.studio-character{height:135px;position:relative;border:1px dashed rgba(143,194,255,.3);border-radius:9px;overflow:hidden;background:#0a111c}.studio-character img{width:100%;height:100%;object-fit:cover}.studio-character>small{position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.7);padding:5px;color:#fff;font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.studio-upload{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;cursor:pointer}.studio-upload input{display:none}.studio-upload span{font-size:24px;color:#8fc2ff}.studio-upload b{font-size:10px}.studio-upload small,.studio-hint{font-size:9px;color:#8292a7}.studio-remove{position:absolute;right:6px;top:6px;border:0;border-radius:50%;width:23px;height:23px;background:rgba(0,0,0,.7);color:#fff;font-size:17px;cursor:pointer}.studio-hint{line-height:1.5;margin:9px 0 0}
        .studio-settings-grid{display:grid;grid-template-columns:1fr 1fr;gap:17px}.studio-style-field{grid-column:1/-1}.studio-choice-row{display:flex;gap:6px}.studio-choice{flex:1;border:1px solid rgba(255,255,255,.13);background:#080e18;color:#aab8ca;border-radius:7px;padding:12px 5px;font-size:11px;cursor:pointer}.studio-choice.active{border-color:#8fc2ff;background:rgba(143,194,255,.12);color:#d8eaff}.studio-generate{width:100%;margin-top:23px;border:0;border-radius:8px;padding:15px;background:#8fc2ff;color:#07101d;font-weight:700;font-size:12px;cursor:pointer}.studio-generate:disabled{opacity:.65;cursor:wait}.studio-no-charge{text-align:center;color:#8292a7;font-size:9px;margin:9px 0}.studio-message{background:rgba(143,194,255,.1);border:1px solid rgba(143,194,255,.25);border-radius:7px;padding:10px;color:#cde4ff;font-size:10px;line-height:1.5}
        .studio-output{position:sticky;top:18px}.studio-output-head{display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:17px}.studio-output-head h2{margin-top:8px}.studio-empty{min-height:340px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:25px}.studio-empty-icon{font-size:38px;color:#8fc2ff}.studio-empty h3{font-size:15px;margin:16px 0 8px}.studio-empty p{max-width:290px;color:#8494a9;font-size:11px;line-height:1.7}.studio-empty-lines{width:80%;display:grid;gap:7px;margin-top:14px}.studio-empty-lines i{height:7px;border-radius:5px;background:rgba(255,255,255,.06)}.studio-empty-lines i:nth-child(2){width:75%}.studio-empty-lines i:nth-child(3){width:88%}.studio-result-note{font-size:8px;color:#91bfff;letter-spacing:.13em;margin:16px 0 10px}.studio-scenes{display:grid;gap:10px}.studio-scene-card{border:1px solid rgba(255,255,255,.1);border-radius:9px;overflow:hidden;background:#0a111b}.studio-scene-visual{height:95px;display:flex;align-items:center;justify-content:space-between;padding:13px 16px;background:linear-gradient(120deg,#233b55,#182b40 55%,#604c45);color:#dcecff}.studio-scene-visual span,.studio-scene-visual small{font-size:8px;letter-spacing:.1em}.studio-scene-visual b{font-size:25px;color:#b7d9ff}.studio-scene-copy{padding:13px}.studio-scene-copy h3{font-size:12px;margin:0 0 7px}.studio-scene-copy p{font-size:10px;line-height:1.6;color:#9aa9bb;margin:0 0 9px}.studio-scene-copy small{font-size:8px;color:#8fc2ff;letter-spacing:.08em}.studio-result-footer{font-size:9px;color:#91a1b5;padding:8px 0}.studio-engine-note{display:flex;gap:10px;margin-top:20px;padding:13px;border-radius:8px;background:rgba(143,194,255,.07);border:1px solid rgba(143,194,255,.17)}.studio-engine-note>span{color:#9dcaff}.studio-engine-note p{margin:0;color:#9aa9bb;font-size:9px;line-height:1.6}.studio-engine-note b{color:#d7eaff}.studio-footer{width:min(1200px,calc(100% - 48px));margin:28px auto 0;padding-top:17px;border-top:1px solid rgba(255,255,255,.08);display:flex;justify-content:space-between;color:#66768c;font-size:9px;letter-spacing:.1em}.studio-loading{min-height:100vh;display:grid;place-items:center;background:#080d16;color:#a9cefa}
        @media(max-width:850px){.studio-layout{grid-template-columns:1fr}.studio-output{position:static}.studio-heading{align-items:flex-start;flex-direction:column}.studio-topbar{padding:0 18px}.studio-user{display:none}}
        @media(max-width:520px){.studio-heading,.studio-layout{width:calc(100% - 26px)}.studio-heading{margin-top:30px}.studio-editor,.studio-output{padding:16px}.studio-topbar{height:62px}.studio-topbar nav{gap:12px}.studio-topbar nav a,.studio-topbar nav button{font-size:10px}.studio-character{height:105px}.studio-settings-grid{grid-template-columns:1fr}.studio-style-field{grid-column:auto}.studio-footer{width:calc(100% - 26px)}}
      `}</style>
    </main>
  );
}
