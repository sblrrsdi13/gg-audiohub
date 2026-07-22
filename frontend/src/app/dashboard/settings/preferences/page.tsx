"use client";

import { useLocalStorage } from "@/hooks/use-local-storage";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";

export const DEFAULT_FORMAT_TEMPLATE = '{ id = {id}, songname = "{title}", artistname = "{artist}", speed = {speed} },';

export default function SettingsPreferencesPage() {
  const [formatTemplate, setFormatTemplate] = useLocalStorage<string>(
    "audiohub-format-template",
    DEFAULT_FORMAT_TEMPLATE
  );

  const form = useForm({
    defaultValues: {
      template: formatTemplate,
    },
  });

  function onSubmit(data: { template: string }) {
    setFormatTemplate(data.template);
    toast.success("Preferences saved", {
      description: "Your copy format module has been updated.",
    });
  }

  function handleReset() {
    form.setValue("template", DEFAULT_FORMAT_TEMPLATE);
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Preferences</h3>
        <p className="text-sm text-muted-foreground">
          Customize your experience and output formats.
        </p>
      </div>
      <div className="h-px bg-border/50" />
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="template"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Copy Format Module</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Enter format template" 
                    className="font-mono min-h-[100px]"
                    {...field} 
                  />
                </FormControl>
                <FormDescription>
                  This template is used when you click "Copy Format" in the History page.
                </FormDescription>
                <div className="text-sm text-muted-foreground mt-2">
                  Available variables:
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li><code>{`{id}`}</code> - Roblox Asset ID</li>
                    <li><code>{`{title}`}</code> - Audio filename/title</li>
                    <li><code>{`{artist}`}</code> - Audio artist</li>
                    <li><code>{`{speed}`}</code> - Conversion speed used</li>
                  </ul>
                </div>
              </FormItem>
            )}
          />

          <div className="flex gap-4">
            <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
              Save preferences
            </Button>
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset to Default
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
