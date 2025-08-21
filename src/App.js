import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Editor from "./pages/Editor";
import Feed from "./pages/Feed";
import Post from "./pages/Post";

const RequireAuth = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  return user ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/editor" element={<RequireAuth><Editor /></RequireAuth>} />
        <Route path="/feed" element={<RequireAuth><Feed /></RequireAuth>} />
        <Route path="/post/:id" element={<RequireAuth><Post /></RequireAuth>} />
      </Routes>
    </Router>
  );
}
