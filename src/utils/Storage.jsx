// utils/Storage.jsx
// Simple LocalStorage helpers

const KEY = "posts-v1";

export function getPosts() {
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export function setPosts(arr) {
  localStorage.setItem(KEY, JSON.stringify(arr));
}

export function savePost({ title, content, cover }) {
  const posts = getPosts();
  const id = cryptoRandom();
  const now = Date.now();
  const post = {
    id,
    title,
    content, // HTML string from editor
    cover,
    createdAt: now,
    likes: 0,
    liked: false,
    comments: []
  };
  posts.unshift(post);
  setPosts(posts);
  return post;
}

export function getPostById(id) {
  return getPosts().find((p) => p.id === id);
}

export function saveComment(id, text) {
  const user = JSON.parse(localStorage.getItem("currentUser")) || { email: "anon@local" };
  const posts = getPosts();
  const i = posts.findIndex((p) => p.id === id);
  if (i === -1) return null;
  posts[i].comments.push({
    id: cryptoRandom(),
    text,
    time: Date.now(),
    user: user.email
  });
  setPosts(posts);
  return posts[i];
}

export function toggleLike(id) {
  const posts = getPosts();
  const i = posts.findIndex((p) => p.id === id);
  if (i === -1) return null;
  posts[i].liked = !posts[i].liked;
  posts[i].likes += posts[i].liked ? 1 : -1;
  if (posts[i].likes < 0) posts[i].likes = 0;
  setPosts(posts);
  return posts[i];
}

export function deletePost(id) {
  const posts = getPosts();
  const filtered = posts.filter((p) => p.id !== id);
  setPosts(filtered);
  return filtered;
}

export function logout() {
  localStorage.removeItem("currentUser");
}

function cryptoRandom() {
  // Short random id
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
