/** Backend base URL — must match `PORT` / server listen in Backend/index.js */
const stripTrailingSlash = (s) => s.replace(/\/+$/, "");
const fallback = "http://localhost:3000";
const raw =
  typeof import.meta.env.VITE_SERVER === "string"
    ? import.meta.env.VITE_SERVER
    : fallback;
export const API_ORIGIN =
  raw.trim() !== "" ? stripTrailingSlash(raw) : fallback;
