"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Check, Headphones, Music, FileAudio, ExternalLink, Library, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORMAT_TEMPLATE } from "@/app/dashboard/settings/preferences/page";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

interface Job {
  id: string;
  filename: string;
  status: string;
  robloxStatus: string;
  speed: number;
  amplify: number;
  assetId: string;
  date: string;
  robloxAccountLabel: string;
  robloxAccountUsername?: string;
  robloxAccountDisplayName?: string;
  durationMs?: number;
  description?: string;
  error?: string;
}

const formatDuration = (ms?: number) => {
  if (!ms) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function LibraryPage() {
  const { data: jobs, isLoading } = useQuery<Job[]>({
    queryKey: ["audio-jobs"],
    queryFn: () => apiFetch("/audio-jobs"),
    refetchInterval: 30000,
  });

  const [formatTemplate] = useLocalStorage<string>(
    "audiohub-format-template",
    DEFAULT_FORMAT_TEMPLATE
  );

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset page to 1 when searching
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyFormat = (item: any) => {
    const robloxSpeed = item.speed ? (1 / item.speed).toFixed(4) : "1";
    
    const formatted = formatTemplate
      .replace(/{id}/g, item.assetId || "0")
      .replace(/{title}/g, item.filename || "Unknown")
      .replace(/{artist}/g, "Unknown")
      .replace(/{speed}/g, robloxSpeed);

    handleCopy(formatted, `module-${item.id}`);
  };

  // Filter ONLY completed and approved audio + search query
  const libraryItems = (jobs || [])
    .filter((job) => {
      const matchesStatus = job.status === "COMPLETED" && job.robloxStatus === "APPROVED" && job.assetId;
      const matchesSearch = !searchQuery || 
                            job.filename?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            job.assetId?.includes(searchQuery) ||
                            (job.robloxAccountLabel || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (job.robloxAccountUsername || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (job.robloxAccountDisplayName || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalItems = libraryItems.length;
  const paginatedItems = libraryItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Library className="h-8 w-8 text-primary" />
            Audio Library
          </h1>
          <p className="text-muted-foreground mt-1">
            Your collection of audio successfully uploaded and approved by Roblox.
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium">
          <Music className="h-4 w-4 mr-2" />
          {libraryItems.length} Audio Files
        </Badge>
      </div>

      <Card className="border-none shadow-none overflow-hidden bg-transparent rounded-none">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Name</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Description</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Created</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Account</th>
                  <th className="px-6 py-4 text-center font-medium text-blue-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                        Loading library...
                      </div>
                    </td>
                  </tr>
                ) : libraryItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <Headphones className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <p className="text-lg font-medium text-foreground">Library is empty</p>
                        <p className="mt-1 text-sm">Upload audio and wait for Roblox approval to see them here.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((item) => (
                    <tr key={item.id} className="group hover:bg-white/[0.02] transition-colors bg-[#0f1115]">
                      <td className="px-6 py-5">
                        <span className="font-medium text-gray-200 truncate max-w-[200px] md:max-w-[300px] block" title={item.filename}>
                          {item.filename}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-gray-200">
                        {item.description || "Uploaded via AudioHub"}
                      </td>
                      <td className="px-6 py-5 text-gray-200">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-gray-200">
                          {item.robloxAccountUsername ? `@${item.robloxAccountUsername}` : item.robloxAccountLabel}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-xs text-muted-foreground hover:text-foreground opacity-50 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleCopy(item.assetId, `id-${item.id}`)}
                            title="Copy ID"
                          >
                            {copiedId === `id-${item.id}` ? <Check className="h-3.5 w-3.5 text-emerald-500 mr-1" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                            Asset Id
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs text-muted-foreground hover:text-foreground opacity-50 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleCopyFormat(item)}
                            title="Copy Module Format"
                          >
                            {copiedId === `module-${item.id}` ? <Check className="h-3.5 w-3.5 text-emerald-500 mr-1" /> : <FileAudio className="h-3.5 w-3.5 mr-1" />}
                            Format Module
                          </Button>
                          <a 
                            href={`https://create.roblox.com/store/asset/${item.assetId}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="h-8 px-2 flex items-center justify-center rounded-md hover:bg-muted text-muted-foreground hover:text-foreground opacity-50 group-hover:opacity-100 transition-all"
                            title="View on Roblox"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {libraryItems.length > 0 && (
        <DataTablePagination 
          totalItems={totalItems} 
          itemsPerPage={itemsPerPage} 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage} 
        />
      )}
    </div>
  );
}
