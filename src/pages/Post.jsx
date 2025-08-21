import React, { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPostById, saveComment, toggleLike } from "../utils/Storage";
import { Heart, MessageCircle, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import "../styles/post.css";

export default function Post() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [text, setText] = useState("");
  const [likeAnimating, setLikeAnimating] = useState(false);

  useEffect(() => { setPost(getPostById(id)); }, [id]);

  const onSubmit = () => {
    if (!text.trim()) return;
    const updated = saveComment(id, text.trim());
    setPost(updated);
    setText("");
  };

  const onLike = () => {
    const updated = toggleLike(id);
    setPost(updated);
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 500);
  };

  const time = useMemo(() => {
    if (!post) return "";
    const d = new Date(post.createdAt);
    return d.toLocaleString();
  }, [post]);

  if (!post) return <div className="post-wrap"><div className="inner">Loading…</div></div>;

  return (
    <div className="post-wrap">
      <header className="post-header">
        <div className="inner head-row">
          <button onClick={() => navigate("/feed")} className="btn-ghost small flex-gap">
            <ArrowLeft size={16} /> Back
          </button>
          <div className="spacer" />
          <span className="meta">{time}</span>
        </div>
      </header>

      <main className="inner post-main">
        {post.cover && <img src={post.cover} alt="cover" className="hero" />}
        <h1 className="title">{post.title}</h1>
        <article className="content" dangerouslySetInnerHTML={{ __html: post.content }} />

        <div className="actions">
          <button onClick={onLike} className="icon-btn">
            <Heart size={26} className={post.liked ? "liked" : ""} />
            {likeAnimating && (
              <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1.4, opacity: 1 }} exit={{ opacity: 0 }} className="like-pop">
                <Heart size={34} className="liked" />
              </motion.div>
            )}
          </button>
          <div className="muted">{post.likes} likes</div>
          <div className="spacer" />
          <div className="muted flex-gap">
            <MessageCircle size={18} /> {post.comments?.length || 0} comments
          </div>
        </div>

        <section className="comments">
          <div className="section-title">Comments</div>
          <ul className="comment-list">
            {(post.comments || []).map((c) => (
              <li key={c.id} className="comment">
                <Avatar email={c.user} />
                <div>
                  <div className="comment-head">
                    <span className="author">{c.user.split("@")[0]}</span>
                    <span className="muted">{new Date(c.time).toLocaleTimeString()}</span>
                  </div>
                  <div className="comment-text">{c.text}</div>
                </div>
              </li>
            ))}
            {(post.comments || []).length === 0 && (
              <li className="muted pad">Be the first to comment.</li>
            )}
          </ul>

          <div className="add-comment">
            <Avatar email={JSON.parse(localStorage.getItem("currentUser"))?.email} />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSubmit()}
              placeholder="Add a comment…"
              className="comment-input"
            />
            <button onClick={onSubmit} className="btn-primary small" disabled={!text.trim()}>
              Post
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function Avatar({ email }) {
  const name = (email || "u").split("@")[0];
  const initials = name.slice(0, 2).toUpperCase();
  return <div className="avatar">{initials}</div>;
}
