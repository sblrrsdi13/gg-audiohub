"use client";

import { useState } from "react";
import { Link2, PlaySquare, Music2, Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAudioJobs } from "@/hooks/use-audio-jobs";
import { toast } from "sonner";

interface AudioUrlImportProps {
  onUrlSubmit: (url: string, title?: string) => void;
}

export function AudioUrlImport({ onUrlSubmit }: AudioUrlImportProps) {
  const [url, setUrl] = useState("");
  const [metadata, setMetadata] = useState<any>(null);
  const { getUrlInfo } = useAudioJobs();

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    try {
      const info = await getUrlInfo.mutateAsync(url.trim());
      
      // Clean up the title: remove text in brackets/parentheses
      let cleanedTitle = info.title
        .replace(/\([^)]*\)/g, "") 
        .replace(/\[[^\]]*\]/g, "")
        .replace(/【[^】]*】/g, "")
        .trim();
        
      // Sometimes titles have "Official Video", etc left behind if not in brackets
      cleanedTitle = cleanedTitle.replace(/official video/i, "").replace(/music video/i, "").replace(/official audio/i, "").trim();
      
      // Clean up extra spaces/dashes
      cleanedTitle = cleanedTitle.replace(/\s+/g, ' ').replace(/\s-\s*$/, '').trim();

      // Combine with uploader if it's not already in the title
      let finalTitle = cleanedTitle;
      if (info.uploader && !cleanedTitle.toLowerCase().includes(info.uploader.toLowerCase())) {
        finalTitle = `${info.uploader} - ${cleanedTitle}`;
      }

      setMetadata({ ...info, displayTitle: finalTitle });
      onUrlSubmit(url.trim(), finalTitle);
      toast.success("Audio loaded successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to load audio from URL");
      setMetadata(null);
    }
  };

  const handleReset = () => {
    setUrl("");
    setMetadata(null);
    onUrlSubmit("");
  };

  if (metadata) {
    const durationMins = Math.floor(metadata.duration / 60);
    const durationSecs = metadata.duration % 60;
    const durationStr = `${durationMins}:${durationSecs.toString().padStart(2, '0')}`;

    return (
      <div className="w-full border rounded-xl bg-card overflow-hidden">
        <div className="p-4 border-b bg-muted/30 flex justify-between items-center">
          <div className="flex items-center gap-2 text-emerald-500 font-medium">
            <CheckCircle2 className="h-5 w-5" />
            Audio Loaded
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            Change URL
          </Button>
        </div>
        <div className="p-6 flex flex-col md:flex-row gap-6 items-start">
          {metadata.thumbnail ? (
            <div className="w-full md:w-48 aspect-video md:aspect-square relative rounded-lg overflow-hidden shrink-0 bg-black">
              <img src={metadata.thumbnail} alt={metadata.displayTitle} className="object-cover w-full h-full opacity-80" />
            </div>
          ) : (
            <div className="w-full md:w-48 aspect-video md:aspect-square relative rounded-lg overflow-hidden shrink-0 bg-primary/10 flex items-center justify-center">
              <Music2 className="h-12 w-12 text-primary/50" />
            </div>
          )}
          
          <div className="space-y-3 flex-1 min-w-0">
            <h3 className="text-xl font-semibold line-clamp-2" title={metadata.displayTitle}>
              {metadata.displayTitle}
            </h3>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {metadata.uploader && (
                <div className="flex items-center gap-1">
                  <PlaySquare className="h-4 w-4" />
                  <span className="truncate">{metadata.uploader}</span>
                </div>
              )}
              {metadata.duration > 0 && (
                <div className="flex items-center gap-1">
                  <span className="font-mono bg-muted px-2 py-0.5 rounded text-xs">
                    {durationStr}
                  </span>
                </div>
              )}
            </div>
            
            <p className="text-sm text-muted-foreground mt-4 break-all opacity-70">
              {url}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="border rounded-xl bg-card border-dashed p-8 md:p-12 text-center flex flex-col items-center justify-center">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <Link2 className="h-8 w-8 text-primary" />
        </div>
        
        <h3 className="text-xl font-semibold mb-2">Import from URL</h3>
        <p className="text-sm text-muted-foreground max-w-sm mb-8">
          Paste a YouTube or SoundCloud link to extract and convert the audio directly to your Roblox account.
        </p>

        <form onSubmit={handleCheck} className="w-full max-w-md flex flex-col gap-4">
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2 text-muted-foreground">
              <PlaySquare className="h-4 w-4" />
              <div className="w-px h-4 bg-border"></div>
              <Music2 className="h-4 w-4" />
            </div>
            <Input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="pl-16 h-12 bg-background/50 focus-visible:ring-primary/20"
              required
              disabled={getUrlInfo.isPending}
            />
          </div>
          <Button type="submit" className="h-12 w-full" disabled={!url.trim() || getUrlInfo.isPending}>
            {getUrlInfo.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Fetching info...
              </>
            ) : (
              "Load Audio"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
