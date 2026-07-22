"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Link from "next/link";

const HELP_ITEMS = [
  {
    title: "FAQ",
    description: "Frequently asked questions about AudioHub.",
    content: (
      <div className="space-y-4">
        <div>
          <h4 className="font-semibold text-foreground">Why did my upload fail?</h4>
          <p className="text-muted-foreground mt-1">Uploads can fail if your audio file is corrupted, if your Roblox Account API Key lacks the necessary permissions, or if you have reached your Roblox upload quota.</p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground">Can I upload files larger than 20MB?</h4>
          <p className="text-muted-foreground mt-1">Yes, AudioHub will automatically detect files larger than 20MB (or longer than 7 minutes) and split them into multiple segments to comply with Roblox's limits.</p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground">Is my Roblox API Key safe?</h4>
          <p className="text-muted-foreground mt-1">Yes, all API Keys are encrypted securely using AES-256 before being stored in our database. We cannot read the raw key.</p>
        </div>
      </div>
    ),
  },
  {
    title: "How to get a Roblox API Key",
    description: "Step-by-step guide to generating an Open Cloud API key.",
    content: (
      <div className="space-y-4">
        <p>To use AudioHub, you need an Open Cloud API Key from Roblox. Follow these steps:</p>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Go to the <a href="https://create.roblox.com/dashboard/credentials" target="_blank" rel="noreferrer" className="text-primary hover:underline">Roblox Creator Dashboard</a> (All Tools &gt; API Keys).</li>
          <li>Set a name for your API key (e.g., "AudioHub")</li>
          <li>Create an API key with read and write permissions (Assets:Read and Assets:Write) to enable moderation detection</li>
          <li>Click "Save &amp; Generate Key" button</li>
          <li>Copy the generated API key (you won't be able to see it again)</li>
          <li>Paste the API key into the "Roblox Accounts" form in AudioHub and click Save</li>
        </ol>
      </div>
    ),
  },
  {
    title: "Contact Support",
    description: "Get in touch with our team for help.",
    content: (
      <div className="space-y-4">
        <p>If you are experiencing issues with your account or need general assistance, our support team is ready to help.</p>
        <p><strong>Email:</strong> sabilarrusdi787@gmail.com</p>
        <p><strong>Discord:</strong> @_sblrrsdi </p>
      </div>
    ),
  },
  {
    title: "Report a Bug",
    description: "Found an issue? Let us know so we can fix it.",
    content: (
      <div className="space-y-4">
        <p>We appreciate your help in making AudioHub better! If you encounter a bug, please follow these steps:</p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Check the FAQ to see if it's a known issue.</li>
          <li>Take a screenshot or screen recording of the error.</li>
          <li>Note the time the error occurred and what you were trying to do.</li>
          <li>Send this information to our support email or post it in our Discord's bug-reports channel.</li>
        </ol>
      </div>
    ),
  },
  {
    title: "Tutorials",
    description: "Learn how to use AudioHub effectively.",
    content: (
      <div className="space-y-4">
        <p>Getting started with AudioHub is easy. Here are some quick tips:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Adding an Account:</strong> Go to the "Roblox Accounts" menu, click "Add Account", and paste your Open Cloud API Key. Ensure the key has Asset Create permissions.</li>
          <li><strong>Uploading Audio:</strong> Navigate to "Upload Audio", select your desired Roblox account, choose your audio files (or paste a YouTube URL), and click Upload.</li>
          <li><strong>Audio Splitter:</strong> You don't need to do anything manually! If your audio is too long, our server will automatically split it for you during the upload process.</li>
        </ul>
      </div>
    ),
  },
];

export default function HelpPage() {
  return (
    <div className="w-full px-6 pb-20 pt-2 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading mb-1">Help & Support</h1>
        <p className="text-muted-foreground">
          Find answers, contact support, and learn how to use AudioHub.
        </p>
      </div>

      <div className="w-full">
        <Accordion type="single" collapsible className="w-full space-y-0">
          {HELP_ITEMS.map((item) => (
            <AccordionItem key={item.title} value={item.title} className="border-b border-white/5 last:border-none">
              <AccordionTrigger className="hover:no-underline py-5 px-4 hover:bg-white/[0.02] transition-colors rounded-lg">
                <div className="flex flex-col items-start text-left gap-1.5">
                  <span className="font-bold text-base text-foreground tracking-tight">{item.title}</span>
                  <span className="text-sm font-normal text-muted-foreground">{item.description}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6 px-4 pt-2 text-sm text-foreground/80 leading-relaxed">
                {item.content}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      
      <div className="flex justify-center pt-8">
        <div className="flex items-center gap-2 text-muted-foreground opacity-50">
          <img src="/GG-AudioHub.svg" alt="AudioHub" className="w-6 h-6 grayscale" />
          <span className="font-bold tracking-tight">AudioHub</span>
        </div>
      </div>
    </div>
  );
}
