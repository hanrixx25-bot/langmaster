const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (typeof window !== "undefined") {
    if (token) sessionStorage.setItem("langmaster_access", token);
    else sessionStorage.removeItem("langmaster_access");
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== "undefined") {
    accessToken = sessionStorage.getItem("langmaster_access");
  }
  return accessToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  register: (data: { email: string; password: string; displayName: string }) =>
    request<{ accessToken: string; user: any }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    request<{ accessToken: string; user: any }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  logout: () => request<void>("/api/auth/logout", { method: "POST" }),

  getDashboard: () => request<any>("/api/dashboard"),
  getLanguages: () => request<any[]>("/api/languages"),
  getCourses: (code: string) => request<any[]>(`/api/languages/${code}/courses`),
  getLessons: (courseId: string) => request<any[]>(`/api/courses/${courseId}/lessons`),
  getLesson: (id: string) => request<any>(`/api/lessons/${id}`),

  getDueFlashcards: (languageCode: string, limit = 20) =>
    request<{ due: any[]; new: any[] }>(`/api/flashcards/due?languageCode=${languageCode}&limit=${limit}`),
  reviewFlashcard: (wordId: string, grade: number) =>
    request<any>("/api/flashcards/review", { method: "POST", body: JSON.stringify({ wordId, grade }) }),

  submitQuiz: (lessonId: string, answers: Record<string, string | string[]>) =>
    request<any>("/api/quiz/submit", { method: "POST", body: JSON.stringify({ lessonId, answers }) }),
};
