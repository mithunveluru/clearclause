const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export type Doc = {
  id: number;
  original_filename: string;
  source_type: string;
  doc_type: string | null;
  classified_type: string | null;
  document_family: string | null;
  status: string;
  qa_ready: boolean;
  ai_summary_ready: boolean;
  ocr_confidence: number | null;
  created_at: string;
};

export type AISummary = { content: string; model: string | null; created_at: string };

export type Citation = { page: number | null; section: string | null; snippet: string };
export type QAAnswer = { answer: string; citations: Citation[]; confidence_note: string };

export type ExplorerClause = {
  clause_id: number | null;
  finding_id: number | null;
  original_text: string | null;
  plain_english: string;
  why_it_matters: string | null;
  action_text: string;
  issue_type: string;
  risk_level: string;
  confidence: number;
  page_number: number | null;
};

export type ExplorerSection = {
  id: string;
  label: string;
  icon: string;
  risk_level: string;
  item_count: number;
  clauses: ExplorerClause[];
  summary: string;
};

export type TimelineEvent = {
  label: string;
  value: string;
  entity_type: string;
  event_type: string;
  description: string;
};

export type SuggestedQuestion = {
  question: string;
  category: string;
  finding_id: number | null;
};

export type WalkthroughStep = {
  step: number;
  title: string;
  description: string;
  section_id: string;
  insight: string;
};

export type FinancialImpact = {
  upfront_costs: { label: string; value: string }[];
  recurring_costs: { label: string; value: string }[];
  penalties: { label: string; value: string }[];
  hidden_risks: string[];
  total_note: string | null;
};

export type ExplorerDoc = {
  doc_id: number;
  doc_type: string | null;
  document_family: string | null;
  risk_score: number | null;
  risk_band: string | null;
  sections: ExplorerSection[];
  financial_impact: FinancialImpact;
  timeline: TimelineEvent[];
  suggested_questions: SuggestedQuestion[];
  walkthrough: WalkthroughStep[];
  entity_highlights: { label: string; value: string; type: string }[];
  analysis_summary: string | null;
  strengths: string[];
  recommendations: string[];
};

// Echoed back to prove same-site origin
function csrfCookie(): string | undefined {
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith("cc_csrf="))
    ?.split("=")[1];
}

function csrfHeaders(method?: string): Record<string, string> {
  if (!method || method.toUpperCase() === "GET") return {};
  const token = csrfCookie();
  return token ? { "X-CSRF-Token": decodeURIComponent(token) } : {};
}

// Deduplicate concurrent refreshes
let _refreshing: Promise<boolean> | null = null;

/** A refresh token works once, so tabs take turns. The CSRF cookie is replaced on every
 *  refresh: if it changed while waiting, another tab has already renewed the session. */
async function _tryRefresh(): Promise<boolean> {
  if (!navigator.locks) return _refresh(); // plain-http origins have no Web Locks
  const before = csrfCookie();
  return navigator.locks.request("cc-refresh", () => csrfCookie() !== before || _refresh());
}

async function _refresh(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: csrfHeaders("POST"),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function req(path: string, opts: RequestInit = {}, _retried = false): Promise<Response> {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    credentials: "include",
    headers: { ...csrfHeaders(opts.method), ...(opts.headers as Record<string, string>) },
  });

  // Retry once after refresh; skip auth to avoid loops
  if (res.status === 401 && !_retried && !path.includes("/api/v1/auth/")) {
    if (!_refreshing) _refreshing = _tryRefresh().finally(() => { _refreshing = null; });
    const ok = await _refreshing;
    if (ok) return req(path, opts, true);
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Session expired");
  }

  if (!res.ok) {
    let detail: unknown = res.statusText;
    try { detail = (await res.json()).detail; } catch { /* keep statusText */ }
    throw new Error(typeof detail === "string" ? detail : "Request failed");
  }
  return res;
}

export async function register(email: string, password: string): Promise<void> {
  const res = await fetch(`${BASE}/api/v1/auth/register`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    let detail: unknown = res.statusText;
    try { detail = (await res.json()).detail; } catch { /* keep statusText */ }
    throw new Error(typeof detail === "string" ? detail : "Registration failed");
  }
}

export async function login(email: string, password: string): Promise<void> {
  const res = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    let detail: unknown = res.statusText;
    try { detail = (await res.json()).detail; } catch { /* keep statusText */ }
    throw new Error(typeof detail === "string" ? detail : "Invalid email or password");
  }
  // server sets httpOnly cookies
}

export async function logout(): Promise<void> {
  await fetch(`${BASE}/api/v1/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: csrfHeaders("POST"),
  });
}

const jsonPost = (path: string, body: unknown) =>
  req(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const requestPasswordReset = (email: string) =>
  jsonPost("/api/v1/auth/forgot-password", { email });

export const resetPassword = (token: string, password: string) =>
  jsonPost("/api/v1/auth/reset-password", { token, password });

export const exportAccount = async (): Promise<unknown> =>
  (await req("/api/v1/auth/me/export")).json();

export const deleteAccount = (password: string) =>
  jsonPost("/api/v1/auth/me/delete", { password });

export const DOCUMENTS_PAGE_SIZE = 50;

export const listDocuments = async (offset = 0): Promise<Doc[]> =>
  (await req(`/api/v1/documents?limit=${DOCUMENTS_PAGE_SIZE}&offset=${offset}`)).json();

export const getDocument = async (id: number): Promise<Doc> =>
  (await req(`/api/v1/documents/${id}`)).json();

export async function uploadDocument(file: File): Promise<Doc> {
  const fd = new FormData();
  fd.append("file", file);
  return (await req("/api/v1/documents/upload", { method: "POST", body: fd })).json();
}

export const deleteDocument = (id: number) =>
  req(`/api/v1/documents/${id}`, { method: "DELETE" });

// Top-level navigation sends the auth cookie
// #page=N is the PDF viewer deep link
export const documentFileUrl = (id: number, page?: number | null) =>
  `${BASE}/api/v1/documents/${id}/file${page != null ? `#page=${page}` : ""}`;

// Resets status so the caller poll resumes
export const reprocessDocument = async (id: number): Promise<{ status: string }> =>
  (await req(`/api/v1/documents/${id}/reprocess`, { method: "POST" })).json();

export const fetchReportBlob = async (id: number): Promise<Blob> =>
  (await req(`/api/v1/documents/${id}/report`)).blob();

export async function getAiSummary(id: number): Promise<AISummary | null> {
  try {
    return await (await req(`/api/v1/documents/${id}/ai-summary`)).json();
  } catch {
    return null;
  }
}

export async function askQuestion(id: number, question: string): Promise<QAAnswer> {
  const res = await req(`/api/v1/documents/${id}/qa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  return res.json();
}

export type Classification = {
  classified_type: string;
  document_family: string | null;
  confidence: number;
  routing_action: "auto" | "confirm" | "manual";
};

export async function getClassification(id: number): Promise<Classification | null> {
  try {
    return await (await req(`/api/v1/documents/${id}/classification`)).json();
  } catch {
    return null;
  }
}

export async function getExplorer(id: number): Promise<ExplorerDoc | null> {
  try {
    return await (await req(`/api/v1/documents/${id}/explorer`)).json();
  } catch {
    return null;
  }
}
