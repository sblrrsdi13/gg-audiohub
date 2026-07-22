"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateRobloxAccount } from "@/hooks/use-roblox-accounts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  label: z.string().min(1, "Label is required").max(100),
  apiKey: z.string().min(1, "API Key is required"),
  creatorType: z.enum(["USER", "GROUP"]),
  creatorId: z.string().min(1, "Creator ID is required").max(30),
});

type FormValues = z.infer<typeof formSchema>;

interface AddAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddAccountDialog({ open, onOpenChange }: AddAccountDialogProps) {
  const { mutate: createAccount, isPending } = useCreateRobloxAccount();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      label: "",
      apiKey: "",
      creatorType: "USER",
      creatorId: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    createAccount(data, {
      onSuccess: () => {
        form.reset();
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Connect Roblox Account</DialogTitle>
          <DialogDescription className="space-y-1" asChild>
            <div>
              <div>Add a new Roblox Open Cloud API key. The key will be securely encrypted at rest.</div>
              <div>Need a key? <a href="https://create.roblox.com/dashboard/credentials" target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium">Get one from the Roblox Creator Dashboard</a>.</div>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="label"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Label</FormLabel>
                  <FormControl>
                    <Input placeholder="My Main Game" {...field} />
                  </FormControl>
                  <FormDescription>
                    A friendly name to identify this account connection.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="apiKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>API Key</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="^v1^..." {...field} />
                  </FormControl>
                  <FormDescription>
                    Must have "Assets" Read/Write scopes for the selected Universe.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="creatorType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Creator Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="USER">User</SelectItem>
                        <SelectItem value="GROUP">Group</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="creatorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Creator ID</FormLabel>
                    <FormControl>
                      <Input placeholder="User/Group ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="bg-[#335fff] hover:bg-[#335fff]/90 text-white border-transparent">
                {isPending ? "Connecting..." : "Connect Account"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
