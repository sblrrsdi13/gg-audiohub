"use client";

import { useState } from "react";
import { Headphones, UploadCloud, Link2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AudioUploader } from "@/components/audio/audio-uploader";
import { AudioUrlImport } from "@/components/audio/audio-url-import";
import { AudioSettings, AudioSettingsValues } from "@/components/audio/audio-settings";
import { useRobloxAccounts } from "@/hooks/use-roblox-accounts";
import { useAudioJobs } from "@/hooks/use-audio-jobs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function AudioPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [url, setUrl] = useState<string>("");
  const [urlTitle, setUrlTitle] = useState<string>("");
  const [activeTab, setActiveTab] = useState("upload");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [customTitle, setCustomTitle] = useState<string>("");
  
  const [settings, setSettings] = useState<AudioSettingsValues>({
    speed: 2.3,
    amplify: -4,
    maxDuration: 400,
  });

  const { data: accounts = [], isLoading: isLoadingAccounts } = useRobloxAccounts();
  const { createJob } = useAudioJobs();
  const router = useRouter();

  // Set default account when loaded
  if (accounts.length > 0 && !selectedAccountId) {
    setSelectedAccountId(accounts[0].id);
  }

  const canConvert = 
    ((activeTab === "upload" && files.length > 0) || (activeTab === "url" && url.length > 0)) &&
    selectedAccountId !== "";

  const handleUrlSubmit = (newUrl: string, title?: string) => {
    setUrl(newUrl);
    if (title) {
      setUrlTitle(title);
    } else {
      setUrlTitle("");
    }
  };

  const handleConvert = async () => {
    if (!canConvert) return;
    
    try {
      const finalTitle = customTitle.trim() !== "" ? customTitle.trim() : (activeTab === "url" && urlTitle ? urlTitle : undefined);
      
      await createJob.mutateAsync({
        robloxAccountId: selectedAccountId,
        source: activeTab === "upload" ? "LOCAL_UPLOAD" : "YOUTUBE", // or SOUNDCLOUD based on logic
        sourceUrl: activeTab === "url" ? url : undefined,
        fileName: finalTitle,
        file: activeTab === "upload" ? files[0] : undefined,
        speed: settings.speed,
        amplify: settings.amplify,
        maxDuration: settings.maxDuration,
      });

      toast.success("Conversion job started!");
      router.push("/dashboard/uploads");
    } catch (error: any) {
      toast.error(error.message || "Failed to start conversion");
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20 pt-2">
      <div>
        <p className="text-muted-foreground">
          Manage and upload your audio files for conversion.
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-card rounded-xl p-6">
          <label className="text-sm font-medium mb-2 block">Select Roblox Account</label>
          <select 
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            disabled={isLoadingAccounts || accounts.length === 0}
          >
            {isLoadingAccounts ? (
              <option>Loading accounts...</option>
            ) : accounts.length === 0 ? (
              <option>No Roblox accounts found. Add one first!</option>
            ) : (
              accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.robloxUsername ? `@${acc.robloxUsername}` : acc.label} - {acc.creatorId}
                </option>
              ))
            )}
          </select>
          {accounts.length === 0 && !isLoadingAccounts && (
            <p className="text-xs text-destructive mt-2">
              You need to add a Roblox Account in the settings before you can upload.
            </p>
          )}
        </div>

        <div className="bg-card rounded-xl p-6 mb-6">
          <label className="text-sm font-medium mb-2 block">Name (Opsional)</label>
          <input
            type="text"
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="Biarkan kosong untuk menggunakan nama file asli"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
          />
        </div>

        <Tabs defaultValue="upload" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-14 bg-card rounded-xl p-1 mb-6">
            <TabsTrigger value="upload" className="rounded-lg h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
              <UploadCloud className="w-4 h-4 mr-2" />
              Upload File
            </TabsTrigger>
            <TabsTrigger value="url" className="rounded-lg h-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
              <Link2 className="w-4 h-4 mr-2" />
              From URL
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="upload" className="mt-0 outline-none">
            <AudioUploader onFilesSelected={setFiles} />
          </TabsContent>
          
          <TabsContent value="url" className="mt-0 outline-none">
            <AudioUrlImport onUrlSubmit={handleUrlSubmit} />
          </TabsContent>
        </Tabs>

        <AudioSettings
          values={settings}
          onChange={setSettings}
          onConvert={handleConvert}
          isConverting={createJob.isPending}
          canConvert={canConvert}
        />
      </div>
    </div>
  );
}
