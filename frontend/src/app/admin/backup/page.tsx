"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  Database, 
  Download, 
  UploadCloud, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw, 
  FileJson, 
  Server,
  Loader2,
  Users,
  Key,
  Music,
  Activity,
  Calendar,
  Lock
} from "lucide-react";

interface BackupStats {
  provider: string;
  status: string;
  totalRecords: number;
  tables: {
    users: number;
    accounts: number;
    robloxAccounts: number;
    audioFiles: number;
    conversionJobs: number;
    uploadJobs: number;
    subscriptions: number;
    payments: number;
    notifications: number;
    userSettings: number;
    auditLogs: number;
  };
  generatedAt: string;
}

export default function AdminBackupPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedBackup, setParsedBackup] = useState<any | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [showConfirmRestore, setShowConfirmRestore] = useState(false);

  // Fetch backup stats
  const { data: stats, isLoading, isRefetching, refetch } = useQuery<BackupStats>({
    queryKey: ["admin-backup-stats"],
    queryFn: () => apiFetch<BackupStats>("/admin/backup/stats"),
  });

  // Handle Export / Download
  const handleDownloadBackup = async () => {
    try {
      setIsExporting(true);
      toast.info("Generating full database snapshot...");
      
      const response = await apiFetch<any>("/admin/backup/export");
      const jsonStr = JSON.stringify(response, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      
      const now = new Date();
      const dateStr = now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const filename = `ggaudiohub-backup-${dateStr}.json`;
      
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`Backup downloaded successfully! (${(blob.size / 1024).toFixed(1)} KB)`);
      queryClient.invalidateQueries({ queryKey: ["admin-backup-stats"] });
    } catch (err: any) {
      toast.error(err.message || "Failed to export database backup");
    } finally {
      setIsExporting(false);
    }
  };

  // Handle File Selection & Validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setParseError(null);
    setParsedBackup(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const json = JSON.parse(text);

        if (!json.data || !json.counts) {
          throw new Error("Invalid backup structure: Missing required data/counts fields");
        }

        setParsedBackup(json);
        toast.success(`Valid backup loaded: ${file.name}`);
      } catch (err: any) {
        setParseError(err.message || "Failed to parse JSON file");
        setParsedBackup(null);
        toast.error("File is not a valid GG AudioHub backup JSON");
      }
    };
    reader.readAsText(file);
  };

  // Restore Mutation
  const restoreMutation = useMutation({
    mutationFn: (data: any) =>
      apiFetch<any>("/admin/backup/restore", {
        method: "POST",
        body: JSON.stringify({ data }),
      }),
    onSuccess: (res) => {
      toast.success("Database restored successfully!");
      setShowConfirmRestore(false);
      setSelectedFile(null);
      setParsedBackup(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      queryClient.invalidateQueries({ queryKey: ["admin-backup-stats"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to restore database backup");
    },
  });

  const handleConfirmRestore = () => {
    if (!parsedBackup) return;
    restoreMutation.mutate(parsedBackup);
  };

  return (
    <div className="space-y-6 pb-20 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Database className="h-8 w-8 text-primary" />
              Database Backup & Recovery
            </h1>
            <Badge variant="outline" className="border-red-500/30 text-red-400 bg-red-500/10 gap-1 px-2.5 py-0.5">
              <Lock className="h-3 w-3" />
              SUPER ADMIN
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Export full snapshots of your Supabase PostgreSQL database or restore data safely.
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => refetch()} 
          disabled={isLoading || isRefetching}
          className="self-start sm:self-auto gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh Stats
        </Button>
      </div>

      {/* Database Status & Table Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Database Host</CardTitle>
            <Server className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-emerald-400 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              {stats?.provider || "Supabase PostgreSQL"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Status: Active & Connected</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Database className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : (stats?.totalRecords ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Across 11 registered database tables</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Users & Credentials</CardTitle>
            <Users className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {isLoading ? "..." : (stats?.tables?.users ?? 0)} Users
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.tables?.accounts ?? 0} authentication accounts
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roblox Accounts</CardTitle>
            <Key className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-400">
              {isLoading ? "..." : (stats?.tables?.robloxAccounts ?? 0)} Accounts
            </div>
            <p className="text-xs text-muted-foreground mt-1">API keys securely encrypted (AES-256)</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Actions: Export vs Restore */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Export Backup Card */}
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Download className="h-5 w-5" />
              Export Full Database Backup
            </CardTitle>
            <CardDescription>
              Download a complete snapshot containing all users, credentials, roblox accounts, jobs, and settings as an offline JSON file.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-primary/5 border border-primary/15 p-4 text-sm space-y-2">
              <div className="flex items-center gap-2 font-medium text-white">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Snapshot Details:
              </div>
              <ul className="text-xs text-muted-foreground list-disc list-inside space-y-1 pl-1">
                <li>Users & Auth Credentials (passwords & tokens)</li>
                <li>Linked Roblox Accounts & Creator IDs</li>
                <li>Audio Files, Conversion Jobs & Upload Jobs</li>
                <li>Platform Subscriptions & Payment Records</li>
                <li>System Audit Logs & Settings</li>
              </ul>
            </div>

            <Button 
              className="w-full gap-2 font-semibold h-11" 
              onClick={handleDownloadBackup}
              disabled={isExporting}
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Snapshot...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Download Backup (.json)
                </>
              )}
            </Button>
            <p className="text-[11px] text-muted-foreground text-center">
              Keep your downloaded backup files stored safely. Never share raw credentials with unauthorized parties.
            </p>
          </CardContent>
        </Card>

        {/* Restore Backup Card */}
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-400">
              <UploadCloud className="h-5 w-5" />
              Restore Database from Backup
            </CardTitle>
            <CardDescription>
              Upload a previously downloaded GG AudioHub backup file to restore or recover database records.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Input Box */}
            <div className="border-2 border-dashed border-border rounded-lg p-5 text-center hover:border-primary/50 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
                id="backup-file-input"
              />
              <label 
                htmlFor="backup-file-input" 
                className="cursor-pointer flex flex-col items-center justify-center gap-2"
              >
                <FileJson className="h-8 w-8 text-muted-foreground" />
                <span className="text-sm font-medium text-white">
                  {selectedFile ? selectedFile.name : "Click to select a backup JSON file"}
                </span>
                <span className="text-xs text-muted-foreground">
                  Accepts .json backup files generated by GG AudioHub
                </span>
              </label>
            </div>

            {/* Parse Error Alert */}
            {parseError && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 flex items-start gap-2.5 text-xs text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Parsed Preview */}
            {parsedBackup && (
              <div className="rounded-lg bg-card border border-border p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-muted-foreground border-b border-border/50 pb-2">
                  <span>Export Date:</span>
                  <span className="font-mono text-white">
                    {new Date(parsedBackup.exportedAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground border-b border-border/50 pb-2">
                  <span>Exported By:</span>
                  <span className="text-white">
                    {parsedBackup.exportedBy?.name || "Super Admin"} ({parsedBackup.exportedBy?.email})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                  <div className="bg-secondary/40 rounded px-2 py-1">
                    Users: <span className="text-primary font-bold">{parsedBackup.counts?.users ?? 0}</span>
                  </div>
                  <div className="bg-secondary/40 rounded px-2 py-1">
                    Roblox Accs: <span className="text-amber-400 font-bold">{parsedBackup.counts?.robloxAccounts ?? 0}</span>
                  </div>
                  <div className="bg-secondary/40 rounded px-2 py-1">
                    Audio Files: <span className="text-white font-bold">{parsedBackup.counts?.audioFiles ?? 0}</span>
                  </div>
                  <div className="bg-secondary/40 rounded px-2 py-1">
                    Upload Jobs: <span className="text-white font-bold">{parsedBackup.counts?.uploadJobs ?? 0}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Restore Button */}
            <Button
              variant="destructive"
              className="w-full gap-2 font-semibold h-11"
              disabled={!parsedBackup || restoreMutation.isPending}
              onClick={() => setShowConfirmRestore(true)}
            >
              {restoreMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Restoring Database...
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Restore Database Records
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Modal */}
      {showConfirmRestore && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="max-w-md w-full border-red-500/30 bg-[#121318] shadow-2xl">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2 text-red-400 mb-1">
                <AlertTriangle className="h-5 w-5" />
                <CardTitle className="text-lg">Confirm Database Restore</CardTitle>
              </div>
              <CardDescription>
                You are about to restore records into your live Supabase PostgreSQL database.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3.5 text-xs text-red-300 space-y-1.5">
                <p className="font-semibold text-red-400">Important Safety Warning:</p>
                <p>
                  Records with matching IDs will be safely updated, and new records will be created. No unrelated existing data will be erased.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowConfirmRestore(false)}
                  disabled={restoreMutation.isPending}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleConfirmRestore}
                  disabled={restoreMutation.isPending}
                  className="gap-2"
                >
                  {restoreMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm & Execute Restore
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

