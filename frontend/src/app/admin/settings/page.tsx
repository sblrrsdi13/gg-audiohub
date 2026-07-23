"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Settings, ShieldAlert, Save, Loader2, Send, Megaphone } from "lucide-react";

interface AdminSettings {
  maintenanceMode: boolean;
  maxFileSizeMb: number;
  maxConcurrentJobs: number;
  allowNewRegistrations: boolean;
}

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<AdminSettings>({
    maintenanceMode: false,
    maxFileSizeMb: 20,
    maxConcurrentJobs: 5,
    allowNewRegistrations: true,
  });

  const [broadcast, setBroadcast] = useState({ title: "", message: "" });

  const { data, isLoading } = useQuery<AdminSettings>({
    queryKey: ["admin-settings"],
    queryFn: () => apiFetch(`/admin/settings`),
  });

  useEffect(() => {
    if (data) {
      setSettings(data);
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: (newSettings: AdminSettings) =>
      apiFetch(`/admin/settings`, { 
        method: "PATCH", 
        body: JSON.stringify(newSettings)
      }),
    onSuccess: () => {
      toast.success("Settings updated successfully");
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update settings"),
  });

  const broadcastMutation = useMutation({
    mutationFn: (payload: { title: string; message: string; channel: string }) =>
      apiFetch(`/admin/broadcast`, { 
        method: "POST", 
        body: JSON.stringify(payload)
      }),
    onSuccess: () => {
      toast.success("Broadcast sent to all users!");
      setBroadcast({ title: "", message: "" });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to send broadcast"),
  });

  const handleSaveSettings = () => {
    updateMutation.mutate(settings);
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcast.title || !broadcast.message) {
      toast.error("Please fill in both title and message");
      return;
    }
    broadcastMutation.mutate({ ...broadcast, channel: "IN_APP" });
  };

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
          <Settings className="h-8 w-8" />
          System Settings
        </h1>
        <p className="text-muted-foreground">
          Configure global platform limits, maintenance modes, and send announcements.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* System Configuration Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Global Configuration
            </CardTitle>
            <CardDescription>
              Changes applied here take effect immediately across all users.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between space-x-2 rounded-lg border border-border/50 p-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Maintenance Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Disable all uploads and conversions. Users will see a maintenance screen.
                    </p>
                  </div>
                  <Switch 
                    checked={settings.maintenanceMode}
                    onCheckedChange={(c) => setSettings({...settings, maintenanceMode: c})}
                    className="data-[state=checked]:bg-red-500"
                  />
                </div>

                <div className="flex items-center justify-between space-x-2 rounded-lg border border-border/50 p-4">
                  <div className="space-y-0.5">
                    <Label className="text-base">Allow New Registrations</Label>
                    <p className="text-sm text-muted-foreground">
                      Let new users create accounts on GG AudioHub.
                    </p>
                  </div>
                  <Switch 
                    checked={settings.allowNewRegistrations}
                    onCheckedChange={(c) => setSettings({...settings, allowNewRegistrations: c})}
                  />
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Max File Size Limit (MB)</Label>
                    <Input 
                      type="number" 
                      value={settings.maxFileSizeMb} 
                      onChange={(e) => setSettings({...settings, maxFileSizeMb: parseInt(e.target.value) || 0})}
                    />
                    <p className="text-xs text-muted-foreground">Default limit for FREE users.</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Max Concurrent Jobs</Label>
                    <Input 
                      type="number" 
                      value={settings.maxConcurrentJobs}
                      onChange={(e) => setSettings({...settings, maxConcurrentJobs: parseInt(e.target.value) || 0})}
                    />
                    <p className="text-xs text-muted-foreground">Maximum simultaneous audio conversions per user.</p>
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  onClick={handleSaveSettings}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save Configuration
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Broadcast Notification Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Megaphone className="h-5 w-5" />
              Broadcast Notification
            </CardTitle>
            <CardDescription>
              Send an in-app notification to ALL registered users simultaneously.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div className="space-y-2">
                <Label>Notification Title</Label>
                <Input 
                  placeholder="e.g., Scheduled Maintenance Tonight" 
                  value={broadcast.title}
                  onChange={(e) => setBroadcast({...broadcast, title: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Message Body</Label>
                <textarea 
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  placeholder="Enter the announcement details..."
                  value={broadcast.message}
                  onChange={(e) => setBroadcast({...broadcast, message: e.target.value})}
                />
              </div>

              <div className="rounded-lg bg-amber-500/10 p-4 flex items-start gap-3 border border-amber-500/20">
                <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-500/90">
                  <p className="font-semibold mb-1 text-amber-500">Caution</p>
                  This action cannot be undone. All users will receive this alert in their notification center immediately.
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full"
                variant="default"
                disabled={broadcastMutation.isPending}
              >
                {broadcastMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Send to All Users
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
