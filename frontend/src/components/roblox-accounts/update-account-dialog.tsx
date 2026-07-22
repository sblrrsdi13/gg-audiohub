"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useUpdateRobloxAccount, RobloxAccount } from "@/hooks/use-roblox-accounts";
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

const formSchema = z.object({
  apiKey: z.string().min(1, "API Key is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface UpdateAccountDialogProps {
  account: RobloxAccount;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpdateAccountDialog({ account, open, onOpenChange }: UpdateAccountDialogProps) {
  const { mutate: updateAccount, isPending } = useUpdateRobloxAccount();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      apiKey: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    updateAccount({ id: account.id, apiKey: data.apiKey }, {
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
          <DialogTitle>Update API Key</DialogTitle>
          <DialogDescription className="space-y-1" asChild>
            <div>
              <div>Replace the API key for "{account.label}". The new key will be securely encrypted at rest.</div>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="apiKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New API Key</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="Paste new Roblox API Key here" {...field} />
                  </FormControl>
                  <FormDescription>
                    Requires minimum scopes: asset:read, asset:write (for permissions).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="bg-[#335fff] hover:bg-[#335fff]/90 text-white border-transparent">
                {isPending ? "Updating..." : "Update Key"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
