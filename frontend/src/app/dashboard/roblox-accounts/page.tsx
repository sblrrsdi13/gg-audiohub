"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRobloxAccounts } from "@/hooks/use-roblox-accounts";
import { AccountCard } from "@/components/roblox-accounts/account-card";
import { AddAccountDialog } from "@/components/roblox-accounts/add-account-dialog";

export default function RobloxAccountsPage() {
  const { data: accounts, isLoading } = useRobloxAccounts();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  return (
    <div className="space-y-6 pt-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground mt-1">
            Manage your connected Roblox Open Cloud API keys for uploading audio.
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[#335fff] hover:bg-[#335fff]/90 text-white border-transparent">
          <Plus className="mr-2 h-4 w-4" />
          Add Account
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-xl border bg-card animate-pulse" />
          ))}
        </div>
      ) : accounts && accounts.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 rounded-xl bg-card">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Plus className="h-6 w-6 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No accounts connected</h2>
          <p className="text-muted-foreground max-w-sm text-center mb-6">
            Connect a Roblox Open Cloud API key to start uploading audio files to your games or groups.
          </p>
          <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[#335fff] hover:bg-[#335fff]/90 text-white border-transparent">
            Add Your First Account
          </Button>
        </div>
      )}

      <AddAccountDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
    </div>
  );
}
