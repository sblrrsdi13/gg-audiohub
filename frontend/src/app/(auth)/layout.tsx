import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-black relative overflow-hidden">
      {/* Backdrop Image */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <Image 
          src="/back_drop.webp" 
          alt="Backdrop" 
          fill 
          priority
          className="object-cover object-center opacity-100" 
        />
        {/* Lighter overlay for readability */}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="w-full max-w-md space-y-8 relative z-10">
        {children}
      </div>
    </div>
  );
}
