"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import {
  Upload,
  FileText,
  Trash2,
  Eye,
  Search,
  Send,
  HelpCircle,
  FileCheck,
  TrendingUp,
  CheckCircle2,
  Clock,
  LogOut,
  Calendar,
  RefreshCw,
} from "lucide-react";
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
import { createClient } from "@/lib/supabase/client";
import { useEffect, Suspense } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Users, UserPlus, ShieldPlus } from "lucide-react";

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



const categories = [
  "Handbook",
  "Policies",
  "Academics",
  "Events",
  "Clubs",
  "Announcements",
];

function sanitizeHtmlResponse(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "strong", "em", "ul", "ol", "li", "br", "span", "a", "h1", "h2", "h3", "h4", "blockquote", "code", "pre", "table", "thead", "tbody", "tr", "th", "td"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    FORBID_TAGS: ["script", "iframe", "object", "embed", "form", "input"],
    FORBID_ATTR: ["onerror", "onclick", "onload", "onmouseover"],
  });
}

export default function AdminPage() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Handbook");
  const [testQuestion, setTestQuestion] = useState("");
  const [testAnswer, setTestAnswer] = useState("");
  const [description, setDescription] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Real Data State
  const [documents, setDocuments] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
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

  const SUPER_ADMIN = 'osongfivestar@gmail.com';

  // Fetch data on load
  const fetchData = async (email?: string, forceRefresh = false) => {
    setIsLoadingDocs(true);
    if (forceRefresh) setIsRefreshingAnalytics(true);
    const supabase = createClient();
    const currentEmail = email || userEmail;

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

    // Fetch requests ONLY if Super Admin
    if (currentEmail === SUPER_ADMIN) {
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
        fetchData(user.email);
      }
      setIsInitialLoading(false);
    });

    // Listen for auth changes to KEEP LOGGED IN (Persistence)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUserEmail(session.user.email || null);
        // Only re-fetch if we transitioned from no-email to having-email
        if (!userEmail) fetchData(session.user.email);
      } else if (!isInitialLoading) {
        // ONLY redirect if we are sure the initial check is done and failed
        setUserEmail(null);
        router.push(`/${locale}/auth/login?redirect=/${locale}/admin`);
      }
    });

    return () => subscription.unsubscribe();
  }, [router, userEmail, isInitialLoading]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push(`/${locale}`);
    router.refresh();
  };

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

  if (isInitialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm font-medium text-muted-foreground">Verifying Secure Session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Admin Dashboard
              </h1>
              <p className="mt-2 text-muted-foreground">
                Upload documents, manage your library, and test the AI search
                functionality.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="gap-2 self-start"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? "Signing out..." : "Sign Out"}
            </Button>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content - Upload and Document Management */}
            <div className="space-y-8 lg:col-span-2">
              {/* Upload Section */}
              <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-foreground">
                  Upload Documents
                </h2>

                {/* Drag and Drop Zone */}
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={cn(
                    "mb-6 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors",
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
                  )}
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                    <Upload className="h-7 w-7 text-primary" />
                  </div>
                  <p className="mb-1 text-base font-medium text-foreground">
                    Drag and drop files here
                  </p>
                  <p className="mb-4 text-sm text-muted-foreground">
                    or click to browse from your computer
                  </p>
                  <label className="cursor-pointer">
                    <Button variant="outline" asChild>
                      <span>Browse Files</span>
                    </Button>
                    <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} disabled={isUploading} accept={ALLOWED_FILE_TYPES.join(',')} />
                  </label>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Allowed: PDF, TXT (max 10MB)
                  </p>
                  {uploadError && (
                    <p className="mt-2 text-sm text-destructive">{uploadError}</p>
                  )}
                </div>

                {/* Upload Form */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Category
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      value={description}
                      onChange={handleDescriptionChange}
                      maxLength={MAX_DESCRIPTION_LENGTH}
                      autoComplete="off"
                      placeholder="Brief description of the document"
                      className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>

                <Button
                  className="mt-4 w-full gap-2 sm:w-auto"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  {isUploading ? "Uploading..." : "Upload Document"}
                </Button>
              </section>

              {/* User Management Section (Super Admin Only) */}
              {userEmail === SUPER_ADMIN && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                  <Card className="bg-muted/30 border-border text-foreground overflow-hidden backdrop-blur-sm">
                    <div className="p-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20" />
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                          <ShieldPlus className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">Admin Privileges</h3>
                          <p className="text-sm text-muted-foreground">Manage administrative access</p>
                        </div>
                      </div>
                      <Button
                        onClick={() => document.getElementById('pending-requests')?.scrollIntoView({ behavior: 'smooth' })}
                        disabled={pendingRequests.length === 0}
                        variant="outline"
                        className="w-full bg-background border-border hover:bg-muted text-foreground hover:text-foreground mt-4"
                      >
                        View Pending Requests ({pendingRequests.length})
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Calendar Sync Card */}
                  <Card className="bg-muted/30 border-border text-foreground overflow-hidden backdrop-blur-sm">
                    <div className="p-1 bg-gradient-to-r from-green-500/20 to-emerald-500/20" />
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-green-500/10 rounded-lg">
                          <Calendar className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">Calendar Synchronization</h3>
                          <p className="text-sm text-muted-foreground">Sync official school events live</p>
                        </div>
                      </div>

                      <div className="space-y-3 mb-6">
                        {calendarEvents.length > 0 ? (
                          calendarEvents.map((event, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-background/50 rounded border border-border/50 text-xs">
                              <span className="font-medium truncate max-w-[150px]">{event.title}</span>
                              <span className="text-muted-foreground">{new Date(event.start_time).toLocaleDateString()}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-muted-foreground text-center py-4 italic">No upcoming events synced yet.</p>
                        )}
                      </div>

                      <Button
                        onClick={syncCalendar}
                        disabled={isSyncingCalendar}
                        className="w-full bg-green-600/10 border-green-600/20 hover:bg-green-600/20 text-green-600 font-semibold"
                      >
                        {isSyncingCalendar ? "Syncing..." : "Sync School Calendar Now"}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Access Requests Management (Super Admin ONLY) */}
              {userEmail === SUPER_ADMIN && pendingRequests.length > 0 && (
                <section id="pending-requests" className="scroll-mt-24 rounded-xl border border-destructive/20 bg-destructive/5 p-6 shadow-sm overflow-hidden relative">
                  <div className="absolute top-0 right-0 p-3 opacity-10">
                    <UserPlus className="h-24 w-24" />
                  </div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="rounded-full bg-destructive/10 p-2">
                      <ShieldPlus className="h-5 w-5 text-destructive" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">
                      Pending Access Requests
                    </h2>
                    <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Action Required
                    </span>
                  </div>

                  <div className="space-y-4 relative z-10">
                    {pendingRequests.map((req) => (
                      <Card key={req.id} className="border-border/50 bg-background/50 backdrop-blur-sm">
                        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-foreground">{req.name}</span>
                              <span className="text-xs text-muted-foreground">•</span>
                              <span className="text-xs text-muted-foreground font-mono">{req.email}</span>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1 italic">
                              "{req.reason}"
                            </p>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                              Submitted {new Date(req.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleManageRequest(req.id, 'deny')}
                            >
                              Deny
                            </Button>
                            <Button
                              size="sm"
                              className="text-xs bg-green-600 hover:bg-green-700 text-foreground border-none"
                              onClick={() => handleManageRequest(req.id, 'approve')}
                            >
                              Approve & Notify
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {/* Document Management Table */}
              <section className="rounded-xl border border-border bg-card shadow-sm">
                <div className="border-b border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground">
                    Document Management
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                          Document Name
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                          Category
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                          Upload Date
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-medium text-muted-foreground">
                          Status
                        </th>
                        <th className="px-6 py-3 text-right text-sm font-medium text-muted-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {isLoadingDocs ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-sm text-muted-foreground">
                            Loading documents...
                          </td>
                        </tr>
                      ) : docsLoadFailed ? (
                        <tr>
                          <td colSpan={5} role="alert" className="p-6 text-center text-sm text-destructive">
                            Documents could not be loaded. Please refresh the page.
                          </td>
                        </tr>
                      ) : documents.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-6 text-center text-sm text-muted-foreground">
                            No documents found.
                          </td>
                        </tr>
                      ) : documents.map((doc, index) => (
                        <tr key={index} className="hover:bg-muted/20">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
                              <span className="font-medium text-foreground">
                                {doc.title}
                              </span>
                            </div>
                            {doc.error_message && (
                              <p className="mt-1 max-w-sm break-words pl-8 text-xs text-destructive">
                                {doc.error_message}
                              </p>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">
                            {doc.category}
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">
                            {new Date(doc.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            {doc.status === "indexed" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Indexed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                                <Clock className="h-3.5 w-3.5" />
                                {doc.status}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <a
                                href={doc.file_url}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                              >
                                <Eye className="h-4 w-4" />
                              </a>
                              <button
                                onClick={() => setDocToDelete(doc)}
                                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Test Question Panel */}
              <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">
                    Test Question
                  </h2>
                </div>
                <p className="mb-4 text-sm text-muted-foreground">
                  Test if your documents are being indexed correctly by asking a
                  question.
                </p>

                <form onSubmit={handleTestQuestion} className="mb-4">
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={testQuestion}
                        onChange={handleQuestionChange}
                        maxLength={MAX_QUESTION_LENGTH}
                        autoComplete="off"
                        placeholder="When are finals scheduled?"
                        className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <Button type="submit" className="gap-2">
                      <Send className="h-4 w-4" />
                      Test
                    </Button>
                  </div>
                </form>

                {testAnswer && (
                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <FileCheck className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium text-foreground">
                        AI Response
                      </span>
                    </div>
                    <div
                      className="chat-message-content prose prose-sm max-w-none text-muted-foreground"
                      dangerouslySetInnerHTML={{ __html: testAnswer }}
                    />
                  </div>
                )}
              </section>
            </div>

            {/* Sidebar - Analytics */}
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                    <HelpCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">Total Questions</span>
                  </div>
                  <p className="text-3xl font-bold text-foreground">{totalQuestions.toLocaleString()}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    All time
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span className="text-sm font-medium">Documents</span>
                  </div>
                  <p className="text-3xl font-bold text-foreground">{docsLoadFailed ? "N/A" : documents.filter(d => d.status === 'indexed').length}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Indexed documents
                  </p>
                </div>
              </div>

              {/* Top Questions */}
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-foreground">
                      Top Questions This Week
                    </h3>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => fetchData(undefined, true)}
                    disabled={isRefreshingAnalytics}
                  >
                    <RefreshCw className={cn("h-4 w-4", isRefreshingAnalytics && "animate-spin")} />
                  </Button>
                </div>
                <ul className="space-y-3">
                  {topQuestionsList.length === 0 ? (
                    <li className="text-sm text-muted-foreground">No questions this week.</li>
                  ) : topQuestionsList.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs font-medium text-muted-foreground">
                          {index + 1}
                        </span>
                        <span className="text-sm text-foreground">
                          {item.question}
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Most Used Documents */}
              <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold text-foreground">
                    All Documents
                  </h3>
                </div>
                <ul className="space-y-3">
                  {docsLoadFailed ? (
                    <li className="text-sm text-destructive">Documents could not be loaded.</li>
                  ) : documents.length === 0 ? (
                    <li className="text-sm text-muted-foreground">{isLoadingDocs ? "Loading documents..." : "No documents yet."}</li>
                  ) : documents.map((doc, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <span className="text-sm text-foreground truncate max-w-[160px]">
                        {doc.title}
                      </span>
                      <span className={cn(
                        "text-xs rounded-full px-2 py-0.5",
                        doc.status === 'indexed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      )}>
                        {doc.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* U-06: Accessible delete confirmation dialog */}
      <AlertDialog open={!!docToDelete} onOpenChange={(open) => { if (!open) setDocToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete document?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{docToDelete?.title}&rdquo; will be permanently removed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => handleDeleteDocument(docToDelete?.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
