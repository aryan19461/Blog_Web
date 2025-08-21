import React, { useRef, useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { savePost, getPosts, deletePost } from "../utils/Storage";
import "../styles/editor.css";
import "../styles/theme.css";
import { Bold, Italic, Link2, Heading1, Heading2, Image as Img, Trash2, Save, Home } from "lucide-react";

export default function Editor() {
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => setPosts(getPosts()), []);

  const exec = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
  };

  const makeLink = () => {
    const url = prompt("Enter URL");
    if (!url) return;
    exec("createLink", url);
  };

  const onCover = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCover(reader.result);
    reader.readAsDataURL(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setCover(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const onPublish = () => {
    const content = editorRef.current?.innerHTML || "";
    if (!title.trim() || !content.trim()) {
      alert("Please add a title and some content.");
      return;
    }
    const post = savePost({ title: title.trim(), content, cover });
    setTitle(""); setCover(null);
    if (editorRef.current) editorRef.current.innerHTML = "";
    setPosts(getPosts());
    navigate(`/post/${post.id}`);
  };

  const onClear = () => {
    if (window.confirm("Clear current draft?")) {
      setTitle(""); setCover(null);
      if (editorRef.current) editorRef.current.innerHTML = "";
    }
  };

  const removePost = (id) => {
    if (window.confirm("Delete this post? This cannot be undone.")) {
      deletePost(id);
      setPosts(getPosts());
    }
  };

  return (
    <div className="editor-wrap">
      <header className="editor-header">
        <div className="inner row">
          <Link to="/feed" className="btn-ghost small inline-flex gap-2 items-center">
            <Home size={16}/> Feed
          </Link>
          <div className="spacer" />
          <button onClick={onClear} className="btn-ghost small inline-flex gap-2 items-center">
            <Trash2 size={16}/> Clear Draft
          </button>
          <button onClick={onPublish} className="btn-primary small inline-flex gap-2 items-center">
            <Save size={16}/> Publish
          </button>
        </div>
      </header>

      <main className="inner grid3">
        {/* Composer */}
        <section className="composer" onDragOver={(e)=>e.preventDefault()} onDrop={onDrop}>
          <div className="card">
            <input
              value={title}
              onChange={(e)=>setTitle(e.target.value)}
              placeholder="An elegant title…"
              className="title-input"
            />

            <div className="toolbar">
              <button className="tbtn" title="Bold" onClick={()=>exec('bold')}><Bold size={16}/></button>
              <button className="tbtn" title="Italic" onClick={()=>exec('italic')}><Italic size={16}/></button>
              <button className="tbtn" title="Heading 1" onClick={()=>exec('formatBlock','H1')}><Heading1 size={16}/></button>
              <button className="tbtn" title="Heading 2" onClick={()=>exec('formatBlock','H2')}><Heading2 size={16}/></button>
              <button className="tbtn" title="Link" onClick={makeLink}><Link2 size={16}/></button>
              <label className="tbtn" title="Cover Image">
                <input type="file" accept="image/*" onChange={onCover} hidden />
                <Img size={16}/>
              </label>
            </div>

            {cover ? (
              <div className="cover-wrap">
                <img src={cover} alt="cover" />
              </div>
            ) : (
              <div className="cover-drop">Drop a cover image here or click the image icon.</div>
            )}

            <div
              ref={editorRef}
              className="editor"
              contentEditable
              suppressContentEditableWarning
              placeholder="Write your story…"
            />
          </div>
        </section>

        {/* Side panel: Your posts with delete */}
        <aside className="sidebar">
          <div className="card">
            <div className="side-head">Your Posts</div>
            <ul className="post-list">
              {posts.map(p => (
                <li key={p.id} className="post-item">
                  <Link to={`/post/${p.id}`} className="post-link">{p.title}</Link>
                  <button className="icon-del" onClick={()=>removePost(p.id)} title="Delete post">
                    <Trash2 size={16}/>
                  </button>
                </li>
              ))}
              {posts.length === 0 && <li className="muted pad">No posts yet.</li>}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}
