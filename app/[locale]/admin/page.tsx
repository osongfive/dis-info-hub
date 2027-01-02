"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { marked } from "marked";
import DOMPurify from "dompurify"; // Browser only: the isomorphic version loads jsdom, which crashes on Vercel
import { ExternalLink, RefreshCw, Trash2, Upload } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { DOCUMENT_CATEGORIES, documentName } from "@/lib/documents";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { useEffect } from "react";
import { toast } from "sonner";

// Security: Input validation constants
const MAX_QUESTION_LENGTH = 500;
const MAX_DESCRIPTION_LENGTH = 200;
const ALLOWED_FILE_TYPES = [".pdf", ".txt"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Sanitize user input
function sanitizeInput(input: string, maxLength: number): string {
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>{}]/g, "");
}

// Validate file type and size
function validateFile(file: File): { valid: boolean; error?: string } {
  const extension = "." + file.name.split(".").pop()?.toLowerCase();
  if (!ALLOWED_FILE_TYPES.includes(extension)) {
    return { valid: false, error: `Invalid file type. Allowed: ${ALLOWED_FILE_TYPES.join(", ")}` };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "File size exceeds 10MB limit" };
  }
  return { valid: true };
}

function sanitizeHtmlResponse(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "strong", "em", "ul", "ol", "li", "br", "span", "a", "h1", "h2", "h3", "h4", "blockquote", "code", "pre", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "input"],
    FORBID_ATTR: ["onerror", "onclick", "onload", "onmouseover"],
  });
}

const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });

const h2 = "text-2xl font-bold tracking-[-0.01em]";

export default function AdminPage() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Handbook");
  const [testQuestion, setTestQuestion] = useState("");
  const [testAnswer, setTestAnswer] = useState("");
  const [description, setDescription] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement | null>(null);
  const documentsTitleRef = useRef<HTMLHeadingElement>(null);

  // Real Data State
  const [documents, setDocuments] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [topQuestionsList, setTopQuestionsList] = useState<any[]>([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [docsLoadFailed, setDocsLoadFailed] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshingAnalytics, setIsRefreshingAnalytics] = useState(false);
  const [docToDelete, setDocToDelete] = useState<any | null>(null);

  const router = useRouter();
  const params = useParams();
  const locale = params?.locale || "en";

  // Fetch data on load
  const fetchData = async (owner = isOwner, forceRefresh = false) => {
    setIsLoadingDocs(true);
    if (forceRefresh) setIsRefreshingAnalytics(true);
    const supabase = createClient();

    // Fetch docs
    const { data: docs, error: docsError } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });

    if (!docsError && docs) {
      setDocuments(docs);
    }
    setDocsLoadFailed(!!docsError);
    setIsLoadingDocs(false);

    // Count on the server: reads are capped at 1000 rows
    const { count } = await supabase
      .from('search_queries')
      .select('*', { count: 'exact', head: true });
    if (count !== null) setTotalQuestions(count);

    // Fetch this week's queries for top questions aggregation
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data: rawQueries } = await supabase
      .from('search_queries')
      .select('query')
      .gte('created_at', weekAgo)
      .order('created_at', { ascending: false });

    if (rawQueries) {
      const rawCounts: Record<string, number> = {};
      rawQueries.forEach(q => {
        rawCounts[q.query] = (rawCounts[q.query] || 0) + 1;
      });

      // Attempt AI-powered semantic clustering
      try {
        const clusterRes = await fetch('/api/admin/cluster-queries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            queries: rawQueries.map(q => q.query),
            force: forceRefresh
          })
        });
        
        if (clusterRes.ok) {
          const { clusters } = await clusterRes.json();
          const topicCounts: Record<string, number> = {};
          
          rawQueries.forEach(q => {
            const topic = clusters[q.query] || q.query;
            topicCounts[topic] = (topicCounts[topic] || 0) + 1;
          });

          const sorted = Object.entries(topicCounts)
            .map(([question, count]) => ({ question, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
          setTopQuestionsList(sorted);
        } else {
          throw new Error('Clustering API failed');
        }
      } catch (err) {
        console.warn('AI Clustering failed, falling back to exact match:', err);
        const sorted = Object.entries(rawCounts)
          .map(([question, count]) => ({ question, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
        setTopQuestionsList(sorted);
      }
    }
    setIsRefreshingAnalytics(false);

    // Fetch requests ONLY for the main administrator
    if (owner) {
      const { data: reqs } = await supabase
        .from('admin_access_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (reqs) {
        setRequests(reqs);
      }
    }

    // Fetch 5 most recent upcoming calendar events
    const { data: events } = await supabase
      .from('calendar_events')
      .select('*')
      .gte('end_time', new Date().toISOString())
      .order('start_time', { ascending: true })
      .limit(5);
    setCalendarEvents(events || []);
  };

  useEffect(() => {
    const supabase = createClient();

    // Initial check - use getUser() which validates with server, not just local storage
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push(`/${locale}/auth/login?redirect=/${locale}/admin`);
      } else {
        setUserEmail(user.email || null);
        // Only from getUser(): the saved session can hold an older role
        const owner = user.app_metadata?.role === 'owner';
        setIsOwner(owner);
        fetchData(owner);
      }
      setIsInitialLoading(false);
    });

    // Listen for auth changes to KEEP LOGGED IN (Persistence)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUserEmail(session.user.email || null);
        // Only re-fetch if we transitioned from no-email to having-email
        if (!userEmail) fetchData();
      } else if (!isInitialLoading) {
        // ONLY redirect if we are sure the initial check is done and failed
        setUserEmail(null);
        router.push(`/${locale}/auth/login?redirect=/${locale}/admin`);
      }
    });

    return () => subscription.unsubscribe();
  }, [router, userEmail, isInitialLoading]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    await handleFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // so choosing the same file again fires a change event
    await handleFiles(files);
  };

  const handleFiles = async (files: File[]) => {
    if (files.length === 0 || isUploading) return;
    if (files.length > 1) {
      setUploadError("Please upload one file at a time.");
      return;
    }
    const file = files[0];

    const validation = validateFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || "Invalid file");
      return;
    }

    await uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    const supabase = createClient();

    try {
      // 1. Upload to Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
      const safeCategory = selectedCategory.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const filePath = `${safeCategory}/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      // 2. Insert into DB. Macs decompose Korean file names, so store them composed.
      const title = file.name.normalize('NFC');
      const { data: docData, error: dbError } = await supabase
        .from('documents')
        .insert({
          title,
          description: description || null,
          category: selectedCategory,
          file_url: publicUrlData.publicUrl,
          status: 'processing'
        })
        .select()
        .single();

      if (dbError) {
        const { error: removeError } = await supabase.storage.from('documents').remove([filePath]);
        if (removeError) console.error('Could not remove the uploaded file:', removeError);
        throw dbError;
      }

      // 3. Call API to process/chunk the document
      setDescription("");
      fetchData(); // Refresh list to show processing state immediately

      processDocument(docData.id, publicUrlData.publicUrl, title);

    } catch (err: any) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const processDocument = async (documentId: string, fileUrl: string, title: string) => {
    let failure: string | null = "No response from the server. Check the document's status in the list.";
    try {
      const response = await fetch('/api/process-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, fileUrl })
      });
      if (response.ok) {
        failure = null;
      } else {
        const data = await response.json().catch(() => null);
        failure = data?.error || `Server error (${response.status})`;
      }
    } catch (err) {
      console.error('process-doc request failed:', err);
    }

    if (failure === null) {
      toast.success(`"${title}" was processed and can now be searched.`);
    } else {
      setUploadError(`Processing "${title}" failed: ${failure}`);
      // A timeout or lost connection can leave the row on "processing" for good
      const { error } = await createClient()
        .from('documents')
        .update({ status: 'error' })
        .eq('id', documentId)
        .eq('status', 'processing');
      if (error) console.error('Could not update the document status:', error);
    }
    fetchData(); // Refresh again once processing returns (it might take a bit)
  };

  const handleTestQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedQuestion = sanitizeInput(testQuestion, MAX_QUESTION_LENGTH);
    if (!sanitizedQuestion || isTesting) return;
    setIsTesting(true);
    setTestAnswer("Searching documents...");

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sanitizedQuestion }),
      });

      if (!response.ok) {
        let errData;
        try { errData = await response.json(); } catch(e) {}
        throw new Error((errData && errData.error) || "Failed to get response");
      }

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullText = "";
      // Keep incomplete lines across reader.read() boundaries
      let lineBuffer = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        lineBuffer += decoder.decode(value, { stream: !done });
        const lines = lineBuffer.split('\n');
        // At the end, whatever is left is a complete line (cached answers have no newline)
        lineBuffer = done ? "" : lines.pop() ?? "";

        for (const line of lines.filter(l => l.trim() !== '')) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.answer) { // Cached hit
              fullText = parsed.answer;
              break;
            }
            if (parsed.type === 'chunk') {
              fullText += parsed.text;
            } else if (parsed.type === 'error') {
              fullText += `\n\n*${parsed.message}*`;
            }
          } catch (e) {
            console.warn('[NDJSON] Skipping unparseable line:', line);
          }
        }

        const pendingText = done ? "No answer was returned. Please try again." : "Thinking...";
        const currentHtml = fullText ? await marked.parse(fullText) : pendingText;
        setTestAnswer(sanitizeHtmlResponse(currentHtml));
      }
    } catch (err: any) {
      setTestAnswer(sanitizeHtmlResponse("Error: " + (err.message || "Failed to get response")));
    } finally {
      setIsTesting(false);
    }
  };

  const handleManageRequest = async (requestId: string, action: 'approve' | 'deny') => {
    try {
      const response = await fetch('/api/admin/manage-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action })
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || 'Action failed');

      if (action === 'approve' && data?.emailSent === false) {
        toast.warning('Request approved, but the notification email was not sent. Please tell the person yourself.');
      } else {
        toast.success(`Request ${action === 'approve' ? 'approved' : 'denied'} successfully`);
      }
      fetchData(); // Refresh list
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleQuestionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_QUESTION_LENGTH) {
      setTestQuestion(value);
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_DESCRIPTION_LENGTH) {
      setDescription(value);
    }
  };

  const syncCalendar = async () => {
    setIsSyncingCalendar(true);
    try {
      const response = await fetch('/api/calendar/sync', { method: 'POST' });
      const data = await response.json();
      if (data.success) {
        toast.success(`Synced ${data.count} events!`);
        // Refresh events
        const supabase = createClient();
        const { data: events } = await supabase
          .from('calendar_events')
          .select('*')
          .gte('end_time', new Date().toISOString())
          .order('start_time', { ascending: true })
          .limit(5);
        setCalendarEvents(events || []);
      } else {
        toast.error(data.error || data.message || "Sync failed");
      }
    } catch (e) {
      toast.error("Network error during sync");
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    try {
      // F-06: Delegate to server-side API for auth-enforced cascade delete.
      const res = await fetch('/api/admin/delete-document', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Delete failed');

      if (data?.warning) toast.warning(data.warning);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Delete failed');
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');

  const indexedCount = documents.filter(d => d.status === 'indexed').length;

  if (isInitialLoading) {
    return (
      <div lang="en" className="flex min-h-dvh items-center justify-center">
        <p role="status" className="searching-line text-lg">Checking your sign-in...</p>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <main id="main" lang="en" className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 lg:px-10 xl:px-18 lg:py-14">
        <h1 className="text-4xl font-bold tracking-[-0.02em]">Admin dashboard</h1>
        <p className="mt-2 text-lg text-muted-foreground tabular-nums">
          {docsLoadFailed ? "Documents could not be loaded" : `${indexedCount} searchable ${indexedCount === 1 ? "document" : "documents"}`}
          , {totalQuestions.toLocaleString("en")} {totalQuestions === 1 ? "question" : "questions"} asked so far
        </p>

        {/* Access Requests Management (Super Admin ONLY) */}
        {isOwner && pendingRequests.length > 0 && (
          <section id="pending-requests" className="mt-9 scroll-mt-24 rounded-xl border-2 border-primary px-5 py-6 sm:px-7">
            <h2 className={h2}>
              {pendingRequests.length === 1 ? "1 person is" : `${pendingRequests.length} people are`} asking for admin access
            </h2>
            <ul className="mt-3">
              {pendingRequests.map((req) => (
                <li key={req.id} className="flex flex-col gap-4 border-t border-border py-4 first:border-t-0 last:pb-0 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="wrap-anywhere">
                      <strong>{req.name}</strong>{" "}
                      <span className="text-muted-foreground">{req.email}</span>
                    </p>
                    <p tabIndex={req.reason?.length > 400 ? 0 : undefined} className="mt-1 max-h-60 max-w-[70ch] overflow-y-auto wrap-anywhere">{req.reason}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Sent {formatDay(req.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" onClick={() => handleManageRequest(req.id, 'deny')}>Deny</Button>
                    <Button onClick={() => handleManageRequest(req.id, 'approve')}>Approve and email</Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-11 grid gap-x-14 gap-y-14 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0 space-y-14">
            {/* Upload Section */}
            <section>
              <h2 className={h2}>Add a document</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-[14rem_1fr]">
                <div className="grid gap-2">
                  <Label htmlFor="upload-category">Category</Label>
                  <select
                    id="upload-category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="h-12 w-full cursor-pointer rounded-lg border border-input bg-background px-3 text-base"
                  >
                    {DOCUMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="upload-description">Description (optional)</Label>
                  <Input
                    id="upload-description"
                    type="text"
                    value={description}
                    onChange={handleDescriptionChange}
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={cn(
                  "mt-4 flex flex-col items-start gap-x-6 gap-y-4 rounded-xl border-2 border-dashed px-5 py-7 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between sm:px-7",
                  dragActive ? "border-primary bg-accent" : "border-input bg-secondary"
                )}
              >
                <div>
                  <p className="text-lg font-bold">{isUploading ? "Uploading..." : "Drop a file here, or choose one"}</p>
                  <p className="mt-0.5 text-muted-foreground">PDF or TXT, up to 10 MB. It uploads straight away.</p>
                </div>
                <Button disabled={isUploading} onClick={() => fileInputRef.current?.click()}>
                  <Upload aria-hidden />
                  {isUploading ? "Uploading..." : "Choose a file"}
                </Button>
                <input ref={fileInputRef} type="file" aria-label="Document file" className="hidden" onChange={handleFileSelect} disabled={isUploading} accept={ALLOWED_FILE_TYPES.join(',')} />
              </div>
              {uploadError && (
                <p role="alert" className="mt-3 text-destructive wrap-anywhere">{uploadError}</p>
              )}
            </section>

            {/* Document Management */}
            <section>
              <h2 ref={documentsTitleRef} tabIndex={-1} className={cn(h2, "outline-none")}>Documents</h2>
              {docsLoadFailed ? (
                <p role="alert" className="mt-4 text-destructive">Documents could not be loaded. Please refresh the page.</p>
              ) : isLoadingDocs && documents.length === 0 ? (
                <p role="status" className="searching-line mt-4">Loading documents...</p>
              ) : documents.length === 0 ? (
                <p className="mt-4 text-muted-foreground">No documents yet. Add the first one above.</p>
              ) : (
                <ul className="mt-4 border-b border-border">
                  {documents.map((doc) => (
                    <li key={doc.id} className="flex items-center gap-4 border-t border-border py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-[1.0625rem] font-semibold wrap-anywhere">{documentName(doc.title)}</p>
                        <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">
                          {doc.category}, added {formatDay(doc.created_at)},{" "}
                          <span className={cn("font-semibold", doc.status === "indexed" ? "text-success" : doc.status === "error" ? "text-destructive" : "text-warning")}>
                            {doc.status === "indexed" ? "searchable" : doc.status === "error" ? "failed" : doc.status}
                          </span>
                        </p>
                        {doc.error_message && (
                          <p className="mt-1 text-sm text-destructive wrap-anywhere">{doc.error_message}</p>
                        )}
                      </div>
                      <div className="flex shrink-0">
                        {doc.file_url && (
                          <Button asChild variant="ghost" size="icon">
                            <a href={doc.file_url} target="_blank" rel="noreferrer" aria-label={`Open ${documentName(doc.title)}`}>
                              <ExternalLink aria-hidden />
                            </a>
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="hover:text-destructive" aria-label={`Delete ${documentName(doc.title)}`} onClick={(e) => { deleteButtonRef.current = e.currentTarget; setDocToDelete(doc); }}>
                          <Trash2 aria-hidden />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Test Question Panel */}
            <section>
              <h2 className={h2}>Test a question</h2>
              <p className="mt-1 text-muted-foreground">Check that a new document is being used in answers.</p>
              <form onSubmit={handleTestQuestion} className="mt-4 flex h-14 rounded-lg border-2 border-primary outline-offset-2 outline-ring has-[input:focus-visible]:outline-3">
                <input
                  type="text"
                  value={testQuestion}
                  onChange={handleQuestionChange}
                  maxLength={MAX_QUESTION_LENGTH}
                  autoComplete="off"
                  aria-label="Test question"
                  placeholder="When does the school day end?"
                  className="min-w-0 flex-1 rounded-lg bg-transparent px-4 text-[1.0625rem] text-ellipsis outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  disabled={isTesting}
                  className="shrink-0 cursor-pointer rounded-r-[0.4375rem] bg-primary px-6 font-bold text-primary-foreground transition-colors duration-150 hover:bg-primary-hover active:bg-ring disabled:cursor-default disabled:bg-muted-foreground"
                >
                  {isTesting ? "Testing" : "Test"}
                </button>
              </form>
              {testAnswer && (
                <div aria-live="polite" aria-busy={isTesting} className="mt-5 rounded-xl bg-secondary px-5 py-5 sm:px-7">
                  <p className="mb-2 text-sm font-semibold text-muted-foreground">AI-generated answer</p>
                  <div
                    className="chat-message-content"
                    dangerouslySetInnerHTML={{ __html: testAnswer }}
                  />
                </div>
              )}
            </section>
          </div>

          <div className="min-w-0 space-y-12">
            {/* Top Questions */}
            <section>
              <div className="flex items-center justify-between gap-2">
                <h2 className={h2}>Asked this week</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  className="-my-2"
                  aria-label="Refresh this week's questions"
                  onClick={() => fetchData(undefined, true)}
                  disabled={isRefreshingAnalytics}
                >
                  <RefreshCw className={cn(isRefreshingAnalytics && "animate-spin motion-reduce:animate-none")} aria-hidden />
                </Button>
              </div>
              {topQuestionsList.length === 0 ? (
                <p className="mt-2 text-muted-foreground">No questions this week.</p>
              ) : (
                <ol className="mt-2 border-b border-border">
                  {topQuestionsList.map((item) => (
                    <li key={item.question} className="flex justify-between gap-5 border-t border-border py-3">
                      <span className="min-w-0 wrap-anywhere">{item.question}</span>
                      <span className="font-bold tabular-nums">{item.count}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* Calendar Sync */}
            {isOwner && (
              <section>
                <h2 className={h2}>School calendar</h2>
                {calendarEvents.length > 0 ? (
                  <ul className="mt-3 border-b border-border">
                    {calendarEvents.map((event) => (
                      <li key={event.id} className="flex justify-between gap-5 border-t border-border py-3">
                        <span className="min-w-0 wrap-anywhere">{event.title}</span>
                        <span className="shrink-0 text-muted-foreground tabular-nums">
                          {new Date(event.start_time).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "Asia/Seoul" })}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-muted-foreground">No upcoming events. Sync to bring them in.</p>
                )}
                <Button variant="outline" className="mt-4" onClick={syncCalendar} disabled={isSyncingCalendar}>
                  {isSyncingCalendar ? "Syncing..." : "Sync calendar now"}
                </Button>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* U-06: Accessible delete confirmation dialog */}
      <AlertDialog open={!!docToDelete} onOpenChange={(open) => { if (!open) setDocToDelete(null); }}>
        <AlertDialogContent
          lang="en"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            (deleteButtonRef.current ?? documentsTitleRef.current)?.focus();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete document?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{documentName(docToDelete?.title ?? "")}&rdquo; will be removed and no longer used in answers. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                deleteButtonRef.current = null; // its row is about to go
                handleDeleteDocument(docToDelete?.id);
              }}
            >
              Delete document
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
