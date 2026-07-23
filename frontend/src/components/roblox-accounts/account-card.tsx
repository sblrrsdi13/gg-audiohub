"use client";

import { RefreshCw, Trash2, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { RobloxAccount, useDeleteRobloxAccount, useValidateRobloxAccount } from "@/hooks/use-roblox-accounts";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Edit2 } from "lucide-react";
import { UpdateAccountDialog } from "./update-account-dialog";
import { useState } from "react";

interface AccountCardProps {
  account: RobloxAccount;
}

export function AccountCard({ account }: AccountCardProps) {
  const { mutate: deleteAccount, isPending: isDeleting } = useDeleteRobloxAccount();
  const { mutate: validateAccount, isPending: isValidating } = useValidateRobloxAccount();
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);

  return (
    <>
    <Card className={`overflow-hidden transition-all duration-200 border-transparent bg-card hover:bg-card/80 ${!account.isActive ? 'border-destructive/30' : 'hover:border-white/10'}`}>
      <CardHeader className="p-4 pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border bg-muted flex items-center justify-center">
              {account.robloxAvatarUrl ? (
                <img src={account.robloxAvatarUrl} alt={account.robloxUsername || account.label} className="h-full w-full object-cover" />
              ) : (
                <span className="text-muted-foreground font-semibold uppercase">{account.label.substring(0, 2)}</span>
              )}
            </div>
            <div className="space-y-1 overflow-hidden">
              <h3 className="font-semibold text-base leading-none truncate pr-4" title={account.robloxUsername ? `@${account.robloxUsername}` : account.label}>
                {account.robloxUsername ? `@${account.robloxUsername}` : account.label}
              </h3>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs font-normal">
                  {account.creatorType}
                </Badge>
                {account.isActive ? (
                  <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-xs font-normal border-transparent">
                    <CheckCircle2 className="mr-1 h-3 w-3" /> Active
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="text-xs font-normal">
                    <AlertCircle className="mr-1 h-3 w-3" /> Invalid Key
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground -mt-1 shrink-0" onClick={() => setIsUpdateDialogOpen(true)}>
              <Edit2 className="h-4 w-4" />
              <span className="sr-only">Edit API Key</span>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive -mt-1 -mr-1 shrink-0">
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently remove the Roblox account connection "{account.label}" from GG AudioHub.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => deleteAccount(account.id)}
                    disabled={isDeleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-2 text-sm text-muted-foreground space-y-2">
        {account.robloxUsername && account.label !== account.robloxUsername && (
          <div className="flex justify-between items-center py-1">
            <span className="text-foreground/70">Label:</span>
            <span className="font-medium text-foreground truncate max-w-[150px]" title={account.label}>{account.label}</span>
          </div>
        )}
        <div className="flex justify-between items-center py-1">
          <span className="text-foreground/70">Creator ID:</span>
          <span className="font-mono text-foreground select-all">{account.creatorId}</span>
        </div>
        
        {account.stats && (
          <div className="pt-2 mt-2 border-t border-dashed flex justify-between text-xs">
            <div className="flex flex-col items-center">
              <span className="font-semibold text-foreground">{account.stats.totalAudio}</span>
              <span className="text-[10px] uppercase tracking-wider">Total</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-semibold text-emerald-500">{account.stats.approvedAudio}</span>
              <span className="text-[10px] uppercase tracking-wider">Approved</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-semibold text-destructive">{account.stats.rejectedAudio}</span>
              <span className="text-[10px] uppercase tracking-wider">Rejected</span>
            </div>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {account.lastValidatedAt ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="cursor-help border-b border-dashed border-muted-foreground/50 pb-0.5">
                    Checked {formatDistanceToNow(new Date(account.lastValidatedAt), { addSuffix: true })}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{new Date(account.lastValidatedAt).toLocaleString()}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <span className="text-amber-500 flex items-center">
              <AlertCircle className="mr-1 h-3 w-3" /> Not validated yet
            </span>
          )}
        </span>
        
        <Button 
          variant="outline" 
          size="sm" 
          className="h-8 text-xs bg-[#335fff] hover:bg-[#335fff]/90 text-white border-transparent"
          disabled={isValidating}
          onClick={() => validateAccount(account.id)}
        >
          <RefreshCw className={`mr-2 h-3 w-3 ${isValidating ? 'animate-spin' : ''}`} />
          {isValidating ? "Validating..." : "Validate"}
        </Button>
      </CardFooter>
    </Card>
    
    <UpdateAccountDialog 
      account={account} 
      open={isUpdateDialogOpen} 
      onOpenChange={setIsUpdateDialogOpen} 
    />
    </>
  );
}
