import { createSessionStorage } from "react-router";
import type { User } from "./auth.server";

type SessionData = {
  user: User;
};

type SessionFlashData = {
  error: string;
};

const API_URL = process.env.VITE_API_URL || "http://localhost:3000/api";

const { getSession, commitSession, destroySession } =
  createSessionStorage<SessionData, SessionFlashData>({
    cookie: {
      name: "__session",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
      sameSite: "lax",
      secrets: [process.env.SESSION_SECRET || "default-secret"],
      secure: process.env.NODE_ENV === "production",
    },
    async createData(data, expires) {
      const res = await fetch(`${API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, expiresAt: expires }),
      });
      const { sessionId } = await res.json();
      return sessionId;
    },
    async readData(id) {
      const res = await fetch(`${API_URL}/sessions/${id}`);
      if (!res.ok) return null;
      const { data } = await res.json();
      return data;
    },
    async updateData(id, data, expires) {
      await fetch(`${API_URL}/sessions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, expiresAt: expires }),
      });
    },
    async deleteData(id) {
      await fetch(`${API_URL}/sessions/${id}`, {
        method: "DELETE",
      });
    },
  });

export { getSession, commitSession, destroySession };
