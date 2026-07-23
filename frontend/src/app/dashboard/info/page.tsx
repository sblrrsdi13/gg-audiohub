"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const INFO_ITEMS = [
  {
    title: "Privacy Policy",
    description: "Read about how we handle your data and protect your privacy.",
    content: (
      <div className="space-y-4">
        <p><strong>Effective Date:</strong> July 19, 2026</p>
        <p>Welcome to GG AudioHub. We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains what information we collect, how we use it, and what rights you have in relation to it.</p>
        
        <h4 className="font-semibold text-foreground mt-4">1. Information We Collect</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Authentication Data:</strong> When you log in, we collect basic profile information provided by your OAuth provider.</li>
          <li><strong>Roblox API Keys:</strong> We securely store your Roblox Open Cloud API keys. These are encrypted at rest and are exclusively used to perform authorized audio uploads to your Roblox account.</li>
          <li><strong>Audio Files:</strong> Audio files uploaded to our servers or downloaded via URL are processed temporarily for conversion and upload purposes.</li>
        </ul>

        <h4 className="font-semibold text-foreground mt-4">2. How We Use Your Information</h4>
        <p>We use the information collected solely to provide, operate, and maintain the GG AudioHub service. Specifically, your Roblox API key is used strictly to authenticate with Roblox servers and upload audio assets on your behalf.</p>

        <h4 className="font-semibold text-foreground mt-4">3. Data Security and Retention</h4>
        <p>We implement industry-standard security measures, including AES encryption, to protect your API keys. We do not sell, rent, or share your personal information or API keys with any third parties. Audio files may be retained temporarily for processing and history logs, but can be permanently deleted upon request or automatically after a set period.</p>
      </div>
    ),
  },
  {
    title: "Terms of Service",
    description: "The rules and guidelines for using GG AudioHub.",
    content: (
      <div className="space-y-4">
        <p><strong>Effective Date:</strong> July 19, 2026</p>
        <p>By accessing or using GG AudioHub, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.</p>
        
        <h4 className="font-semibold text-foreground mt-4">1. User Conduct and Content Rights</h4>
        <p>You retain all rights to the audio files you upload. By using GG AudioHub to upload audio to Roblox, you represent and warrant that:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>You own or have the necessary licenses, rights, and permissions to use and authorize the upload of the audio.</li>
          <li>Your audio does not infringe on the copyright, trademark, or intellectual property rights of any third party.</li>
          <li>Your audio complies with Roblox's Community Standards and Terms of Use.</li>
        </ul>

        <h4 className="font-semibold text-foreground mt-4">2. Roblox Compliance</h4>
        <p>GG AudioHub is an independent tool and is not affiliated with, endorsed, or sponsored by Roblox Corporation. You are solely responsible for ensuring your actions on GG AudioHub comply with Roblox's Terms of Use. GG AudioHub is not liable for any moderation actions (including account bans or asset deletions) taken by Roblox against your account.</p>

        <h4 className="font-semibold text-foreground mt-4">3. Limitation of Liability</h4>
        <p>In no event shall GG AudioHub or its developers be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of data, loss of access to your Roblox account, or other intangible losses, resulting from your use of our service.</p>
      </div>
    ),
  },
  {
    title: "Licenses",
    description: "Third-party software and libraries information.",
    content: (
      <div className="space-y-2">
        <p>GG AudioHub is a proprietary application that utilizes the following third-party libraries. We acknowledge and are grateful to the creators of:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Next.js & React</strong> (MIT License)</li>
          <li><strong>NestJS</strong> (MIT License)</li>
          <li><strong>Tailwind CSS</strong> (MIT License)</li>
          <li><strong>Prisma ORM</strong> (Apache License 2.0)</li>
          <li><strong>FFmpeg</strong> (LGPL/GPL) - Used for audio conversion and manipulation.</li>
        </ul>
      </div>
    ),
  },
  {
    title: "About",
    description: "Learn more about the GG AudioHub project and its goals.",
    content: (
      <p>GG AudioHub is a comprehensive automation tool specifically designed for Roblox developers. Our goal is to eliminate the tedious process of manual audio formatting, splitting, and uploading by providing a streamlined, fast, and secure dashboard powered by the Roblox Open Cloud API.</p>
    ),
  },
  {
    title: "Version",
    description: "Current application version and release notes.",
    content: (
      <div className="space-y-2">
        <p><strong>Version:</strong> v1.0.0-beta</p>
        <p><strong>Release Notes:</strong></p>
        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
          <li>Initial Beta Launch</li>
          <li>Support for bulk audio uploads to Roblox via Open Cloud</li>
          <li>Automatic audio normalization and amplification</li>
          <li>Integration with YouTube and external URLs</li>
          <li>Secure AES-256 API Key encryption</li>
        </ul>
      </div>
    ),
  },
  {
    title: "Credits",
    description: "The awesome people and technologies behind this project.",
    content: (
      <p>Designed and developed with ❤️ for the Roblox developer community. Special thanks to our beta testers and early adopters who helped shape GG AudioHub.</p>
    ),
  },
];

export default function InfoPage() {
  return (
    <div className="w-full px-6 pb-20 pt-2 space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading mb-1">Information</h1>
        <p className="text-muted-foreground">
          Information, legal documents, and application details.
        </p>
      </div>

      <div className="w-full">
        <Accordion type="single" collapsible className="w-full space-y-0">
          {INFO_ITEMS.map((item) => (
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
    </div>
  );
}
