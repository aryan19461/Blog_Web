// pages/Feed.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getPosts, logout, deletePost, toggleLike } from "../utils/Storage";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlusCircle, Search, X, ThumbsUp, Trash2, Filter, ChevronDown, Share2, Clock
} from "lucide-react";
import "../styles/feed.css";
import "../styles/theme.css";

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const item = {
  hidden: { y: 18, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

// Friendly formatter: e.g., "21 Aug 2025, 08:15 PM"
const dtFmt = new Intl.DateTimeFormat(undefined, {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function Feed() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new"); // new | old | liked
  const [likedOnly, setLikedOnly] = useState(false);
  const [withCoverOnly, setWithCoverOnly] = useState(false);

  // infinite scroll state
  const PAGE = 12;
  const [visible, setVisible] = useState(PAGE);
  const sentinelRef = useRef(null);
  const [liveMsg, setLiveMsg] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setPosts(getPosts());
      setLoading(false);
      setLiveMsg("Feed loaded");
    }, 250);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    let list = [...posts];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.content || "").toLowerCase().includes(q)
      );
    }
    if (likedOnly) list = list.filter((p) => p.liked);
    if (withCoverOnly) list = list.filter((p) => !!p.cover);

    if (sort === "new") list.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "old") list.sort((a, b) => a.createdAt - b.createdAt);
    if (sort === "liked") list.sort((a, b) => (b.likes || 0) - (a.likes || 0));

    return list;
  }, [posts, query, sort, likedOnly, withCoverOnly]);

  useEffect(() => setVisible(PAGE), [query, sort, likedOnly, withCoverOnly]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    let ticking = false;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !ticking) {
          ticking = true;
          setVisible((n) => {
            const next = Math.min(n + PAGE, results.length);
            if (next > n) setLiveMsg("Loading more posts");
            return next;
          });
          setTimeout(() => (ticking = false), 250);
        }
      },
      { rootMargin: "200px 0px 200px 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [results.length]);

  const onDelete = (id, title) => {
    if (window.confirm(`Delete "${title}"? This action cannot be undone.`)) {
      deletePost(id);
      const updated = getPosts();
      setPosts(updated);
      setLiveMsg(`Deleted ${title}`);
    }
  };

  const onToggleLike = (id, title, liked) => {
    toggleLike(id);
    setPosts(getPosts());
    setLiveMsg(`${liked ? "Removed like from" : "Liked"} ${title}`);
  };

  const clearSearch = () => setQuery("");

  const sharePost = async (p) => {
    const url = `${window.location.origin}/post/${p.id}`;
    const title = p.title || "Blog post";
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url });
        setLiveMsg("Share sheet opened");
      } else {
        await navigator.clipboard.writeText(url);
        setLiveMsg("Link copied to clipboard");
        alert("Link copied to clipboard:\n" + url);
      }
    } catch {
      await navigator.clipboard.writeText(url);
      setLiveMsg("Link copied to clipboard");
      alert("Link copied to clipboard:\n" + url);
    }
  };

  return (
    <div className="feed-wrap bg-aurora">
      <a href="#content" className="skip-link">Skip to content</a>

      <div className="blob blob-1" aria-hidden="true" />
      <div className="blob blob-2" aria-hidden="true" />

      <div className="sr-only" aria-live="polite">{liveMsg}</div>

      <header className="feed-header" role="banner">
        <div className="inner row">
          <h1 className="logo-text">Explore</h1>
          <div className="spacer" />
          <button
            onClick={() => navigate("/editor")}
            className="btn-primary small inline-flex gap-2 items-center"
            title="Write a post"
          >
            <PlusCircle size={18} aria-hidden="true" />
            <span>Write</span>
          </button>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="btn-ghost small"
            title="Logout"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="inner controls" aria-label="Feed controls">
        <div className="search" role="search">
          <label htmlFor="feed-search" className="sr-only">Search posts</label>
          <Search size={18} className="icon" aria-hidden="true" />
          <input
            id="feed-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or content…"
            inputMode="search"
            aria-label="Search title or content"
          />
          {query && (
            <button className="clear" onClick={clearSearch} title="Clear search" aria-label="Clear search">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="chips" role="group" aria-label="Filters and sorting">
          <button
            className={`chip ${likedOnly ? "active" : ""}`}
            onClick={() => setLikedOnly((v) => !v)}
            aria-pressed={likedOnly}
            aria-label={likedOnly ? "Show all posts" : "Show liked only"}
            title="Toggle liked filter"
          >
            <ThumbsUp size={16} aria-hidden="true" />
            <span>Liked</span>
          </button>

          <button
            className={`chip ${withCoverOnly ? "active" : ""}`}
            onClick={() => setWithCoverOnly((v) => !v)}
            aria-pressed={withCoverOnly}
            aria-label={withCoverOnly ? "Show posts with or without cover" : "Show only posts with cover"}
            title="Toggle with-cover filter"
          >
            <Filter size={16} aria-hidden="true" />
            <span>With cover</span>
          </button>

          <div className="sort">
            <label htmlFor="sort-select" className="sr-only">Sort posts</label>
            <span aria-hidden="true">Sort</span>
            <div className="select">
              <ChevronDown className="chev" size={14} aria-hidden="true" />
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort posts"
              >
                <option value="new">Newest</option>
                <option value="old">Oldest</option>
                <option value="liked">Most liked</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <main id="content" className="inner feed-main" role="main" tabIndex={-1}>
        {loading ? (
          <div className="feed-grid" role="status" aria-label="Loading posts">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card skeleton" aria-hidden="true" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="empty" role="status">No posts match your filters.</div>
        ) : (
          <>
            <motion.div
              className="feed-grid"
              variants={container}
              initial="hidden"
              animate="visible"
            >
              <AnimatePresence>
                {results.slice(0, visible).map((p) => {
                  const createdISO = new Date(p.createdAt).toISOString();
                  const createdLabel = dtFmt.format(new Date(p.createdAt));
                  return (
                    <motion.article
                      key={p.id}
                      variants={item}
                      layout
                      className="post-card"
                      aria-labelledby={`title-${p.id}`}
                    >
                      {p.cover && (
                        <Link to={`/post/${p.id}`} className="cover-wrap" aria-label={`Open ${p.title}`}>
                          <img
                            src={p.cover}
                            alt={`${p.title} cover`}
                            className="cover"
                          />
                        </Link>
                      )}

                      <div className="card-body">
                        <Link id={`title-${p.id}`} to={`/post/${p.id}`} className="title">
                          {p.title}
                        </Link>

                        {/* NEW: date & time meta */}
                        <div className="meta-row" aria-label="Post date and time">
                          <Clock size={14} aria-hidden="true" />
                          <time dateTime={createdISO} title={createdISO}>
                            {createdLabel}
                          </time>
                          {p.updatedAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="muted">updated</span>
                              <time
                                dateTime={new Date(p.updatedAt).toISOString()}
                                title={new Date(p.updatedAt).toISOString()}
                              >
                                {dtFmt.format(new Date(p.updatedAt))}
                              </time>
                            </>
                          )}
                        </div>

                        <div
                          className="snippet"
                          dangerouslySetInnerHTML={{ __html: p.content }}
                          aria-label="Post preview"
                        />

                        <div className="card-actions" role="group" aria-label="Post actions">
                          <button
                            className={`icon-like ${p.liked ? "on" : ""}`}
                            aria-pressed={!!p.liked}
                            aria-label={p.liked ? `Unlike ${p.title}` : `Like ${p.title}`}
                            onClick={() => onToggleLike(p.id, p.title, p.liked)}
                          >
                            <ThumbsUp size={16} aria-hidden="true" />
                            <span>{p.likes || 0}</span>
                          </button>

                          <button
                            className="icon-share"
                            onClick={() => sharePost(p)}
                            aria-label={`Share ${p.title}`}
                            title="Share"
                          >
                            <Share2 size={16} aria-hidden="true" />
                          </button>

                          <div className="spacer" />

                          <Link to={`/post/${p.id}`} className="readmore" aria-label={`Read ${p.title}`}>
                            Read more
                          </Link>

                          <button
                            className="icon-del"
                            onClick={() => onDelete(p.id, p.title)}
                            aria-label={`Delete ${p.title}`}
                            title="Delete"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>

            <div
              ref={sentinelRef}
              role="status"
              aria-label={visible < results.length ? "Loading more" : "No more posts"}
              className="sentinel"
            />
          </>
        )}
      </main>
    </div>
  );
}
