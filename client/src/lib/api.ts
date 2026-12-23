import type { Category, Language, TeacherId } from './constants';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'lws_token';

export type User = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  onboarded: boolean;
  category: Category;
  goal?: string;
  teachingLanguage: Language;
  teacher: TeacherId;
  plan: 'free' | 'pro';
  planExpiresAt?: string;
  xp: number;
  streak: { count: number; lastActiveDay?: string };
  reminder: { enabled: boolean; time: string; whatsapp: boolean; push: boolean };
};

export type Usage = { freeDailyDoubts: number; used: number; left: number | null };

export type ChatMessage = {
  _id: string;
  role: 'user' | 'assistant';
  content: string;
  tip?: string;
  action?: 'quiz' | null;
  language: Language;
  createdAt: string;
};

export type PublicQuiz = {
  slug: string;
  title: string;
  subject?: string;
  secondsPerQuestion: number;
  xpPerCorrect: number;
  questions: { question: string; options: string[] }[];
};

export type Dashboard = {
  user: User;
  usage: Usage;
  streak: number;
  xp: number;
  level: { level: number; name: string; xpIntoLevel: number; xpForNext: number };
  week: { day: string; label: string; minutes: number; active: boolean }[];
  weekMinutes: number;
  weeklyGoalMinutes: number;
  weakTopics: { topic: string; attempted: number; accuracy: number }[];
  continueTopic: string | null;
};

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const tokenStore = {
  get: () => (typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => window.localStorage.setItem(TOKEN_KEY, t),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Can’t reach the server. Check your internet connection, or make sure the API is running.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) tokenStore.clear();
    throw new ApiError(res.status, data?.error?.message || 'Something went wrong', data?.error?.details);
  }
  return data as T;
}

export const api = {
  sendOtp: (phone: string) => request<{ ok: boolean; phone: string; devCode?: string }>('/auth/otp/send', { method: 'POST', body: { phone } }),
  verifyOtp: (phone: string, code: string) => request<{ token: string; user: User; isNew: boolean }>('/auth/otp/verify', { method: 'POST', body: { phone, code } }),
  google: (credential: string) => request<{ token: string; user: User; isNew: boolean }>('/auth/google', { method: 'POST', body: { credential } }),

  me: () => request<{ user: User; usage: Usage }>('/me'),
  updateMe: (patch: Partial<Pick<User, 'name' | 'category' | 'goal' | 'teachingLanguage' | 'teacher'>> & { reminder?: Partial<User['reminder']> }) =>
    request<{ user: User; usage: Usage }>('/me', { method: 'PATCH', body: patch }),

  chatHistory: (topic = 'general') => request<{ messages: ChatMessage[]; usage: Usage }>(`/chat?topic=${encodeURIComponent(topic)}`),
  sendChat: (body: { message: string; kind?: 'ask' | 'example' | 'summary' | 'quiz'; topic?: string; language?: Language }) =>
    request<{ messages: ChatMessage[]; usage: Usage; demo: boolean }>('/chat', { method: 'POST', body }),

  quiz: (slug: string) => request<{ quiz: PublicQuiz }>(`/quizzes/${slug}`),
  checkAnswer: (slug: string, index: number, choice: number) =>
    request<{ correct: boolean; answerIndex: number; explanation: string; hint?: string }>(`/quizzes/${slug}/check`, { method: 'POST', body: { index, choice } }),
  submitQuiz: (slug: string, answers: number[]) =>
    request<{ score: number; total: number; accuracy: number; xpEarned: number; totalXp: number; streak: number }>(`/quizzes/${slug}/submit`, { method: 'POST', body: { answers } }),

  dashboard: () => request<Dashboard>('/dashboard'),

  paymentConfig: () => request<{ mode: 'razorpay' | 'mock' | 'disabled'; priceInr: number; regularPriceInr: number }>('/payments/config'),
  createOrder: () =>
    request<{ provider: 'razorpay' | 'mock'; orderId: string; keyId?: string; amount: number; currency: string; name: string; description: string; prefill: Record<string, string> }>(
      '/payments/order',
      { method: 'POST' }
    ),
  verifyPayment: (body: { orderId: string; paymentId?: string; signature?: string }) =>
    request<{ ok: boolean; user: User }>('/payments/verify', { method: 'POST', body }),
};

/** Loads an external script once (Razorpay Checkout, Google Identity Services). */
export function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}
