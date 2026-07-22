"use client";

import { Activity, CheckCircle2, Clock, Music, AlertCircle, Loader2, Trash2, Copy, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAudioJobs } from "@/hooks/use-audio-jobs";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORMAT_TEMPLATE } from "@/app/dashboard/settings/preferences/page";

export default function UploadsPage() {
  const { getJobs, deleteJob } = useAudioJobs();
  const { data: history = [], isLoading, error } = getJobs;

  const handleDelete = async (id: string) => {
    try {
      await deleteJob.mutateAsync(id);
      toast.success("Riwayat berhasil dihapus");
    } catch (error: any) {
      toast.error("Gagal menghapus riwayat: " + (error.message || "Unknown error"));
    }
  };

  const [formatTemplate] = useLocalStorage<string>(
    "audiohub-format-template",
    DEFAULT_FORMAT_TEMPLATE
  );

  const handleCopyFormat = (job: any) => {
    const robloxSpeed = job.speed ? (1 / job.speed).toFixed(4) : "1";
    
    const formatted = formatTemplate
      .replace(/{id}/g, job.assetId || "0")
      .replace(/{title}/g, job.title || job.filename || "Unknown")
      .replace(/{artist}/g, "Unknown")
      .replace(/{speed}/g, robloxSpeed);

    navigator.clipboard.writeText(formatted);
    toast.success("Module format copied!", {
      description: formatted.length > 50 ? formatted.substring(0, 47) + "..." : formatted
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64 text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64 text-destructive">
        <p>Failed to load history.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div>
        <p className="text-muted-foreground">
          Daftar audio yang sudah berhasil dikonversi dan diunggah ke Roblox.
        </p>
      </div>

      {history.length === 0 ? (
        <div className="bg-card rounded-xl p-8 text-center text-muted-foreground">
          Belum ada riwayat konversi audio.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {history.map((job) => {
            const robloxSpeed = (1 / job.speed).toFixed(4);
            const robloxSpeedRounded = (1 / job.speed).toFixed(3);
            const timeAgo = formatDistanceToNow(new Date(job.date), { addSuffix: true, locale: localeId });
            
            return (
              <Card key={job.id} className="overflow-hidden transition-all duration-200 border-transparent bg-card hover:bg-card/80 relative group">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 pr-2 max-w-[70%]">
                      <h3 className="font-semibold text-base leading-tight line-clamp-2" title={job.filename}>
                        {job.filename}
                      </h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {timeAgo}
                      </p>
                    </div>
                    <div className="shrink-0 flex items-start gap-1">
                      {job.status === "COMPLETED" ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-xs font-normal border-transparent">
                          <CheckCircle2 className="mr-1 h-3 w-3" /> Sukses
                        </Badge>
                      ) : job.status === "FAILED" ? (
                        <Badge variant="secondary" className="bg-destructive/10 text-destructive hover:bg-destructive/20 text-xs font-normal border-transparent">
                          <AlertCircle className="mr-1 h-3 w-3" /> Gagal
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 text-xs font-normal border-transparent">
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Proses
                        </Badge>
                      )}
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="h-3 w-3" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Hapus Riwayat?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tindakan ini tidak bisa dibatalkan. Riwayat konversi audio "{job.filename}" akan dihapus permanen dari daftar ini. (Audio yang sudah berhasil diupload ke Roblox tidak akan terhapus dari akun Roblox-mu).
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(job.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Hapus
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-2 text-sm text-muted-foreground space-y-3">
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm">
                    <div className="flex flex-col justify-between py-1 border-b border-dashed border-muted-foreground/20 pb-2">
                      <span className="text-foreground/70 text-xs mb-1">Speed Konversi</span>
                      <span className="font-medium text-foreground">{job.speed}x</span>
                    </div>
                    <div className="flex flex-col justify-between py-1 border-b border-dashed border-muted-foreground/20 pb-2">
                      <span className="text-foreground/70 text-xs mb-1">Amplifikasi</span>
                      <span className="font-medium text-foreground">{job.amplify} dB</span>
                    </div>
                    
                    <div className="flex flex-col justify-between py-1 border-b border-dashed border-muted-foreground/20 pb-2">
                      <span className="text-foreground/70 text-xs mb-1">Roblox Asset ID</span>
                      <span className="font-mono text-primary text-xs truncate select-all" title={job.assetId ? `rbxassetid://${job.assetId}` : "Belum ada"}>
                        {job.assetId ? `rbxassetid://${job.assetId}` : "-"}
                      </span>
                    </div>
                    <div className="flex flex-col justify-between py-1 border-b border-dashed border-muted-foreground/20 pb-2">
                      <span className="text-foreground/70 text-xs mb-1">Status Roblox</span>
                      <div>
                        {job.robloxStatus === 'APPROVED' ? (
                          <span className="text-emerald-500 text-xs flex items-center font-medium">
                            <CheckCircle2 className="mr-1 h-3 w-3" /> Diterima
                          </span>
                        ) : job.robloxStatus === 'PENDING' ? (
                          <span className="text-amber-500 text-xs flex items-center font-medium">
                            <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Review
                          </span>
                        ) : job.robloxStatus === 'REJECTED' ? (
                          <span className="text-destructive text-xs flex items-center font-medium">
                            <AlertCircle className="mr-1 h-3 w-3" /> Ditolak
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs">-</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {job.status === "COMPLETED" && (
                    <div className="bg-primary/5 border border-primary/10 rounded-lg p-2.5 text-xs flex items-start gap-2 mt-2">
                      <div className="h-4 w-4 mt-0.5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <span className="text-primary text-[10px] font-bold">i</span>
                      </div>
                      <p className="text-foreground/80 leading-relaxed">
                        Atur <code className="bg-muted px-1 py-0.5 rounded text-primary">PlaybackSpeed</code> = <strong className="text-foreground">{robloxSpeed}</strong> atau <strong className="text-foreground">{robloxSpeedRounded}</strong> di Roblox Studio.
                      </p>
                    </div>
                  )}

                  {job.error && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-2.5 text-xs flex items-start gap-2 text-destructive mt-2">
                      <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
                      <p className="line-clamp-2" title={job.error}>{job.error}</p>
                    </div>
                  )}
                </CardContent>
                
                <CardFooter className="p-2 pt-0 pb-2 border-t border-white/5 bg-muted/10 flex items-center justify-between gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="flex-1 text-xs hover:bg-primary/10 hover:text-primary h-8"
                    onClick={() => handleCopyFormat(job)}
                  >
                    <Copy className="h-3 w-3 mr-2" />
                    Copy Format Module
                  </Button>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="h-8 w-8 flex items-center justify-center shrink-0 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-help transition-colors">
                          <Info className="h-4 w-4" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p className="text-xs max-w-[200px]">Format template dapat disesuaikan di menu <strong>Settings &gt; Preferences</strong>.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
