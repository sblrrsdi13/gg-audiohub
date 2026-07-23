"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Shield, Construction } from "lucide-react";

export default function AdminAuditPage() {
  return (
    <div className="space-y-6 pb-20 pt-2">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
          <Shield className="h-8 w-8" />
          Audit Logs
        </h1>
        <p className="text-muted-foreground">
          View system activity and admin actions.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-20">
          <Construction className="h-16 w-16 text-muted-foreground/50 mb-6" />
          <h3 className="text-xl font-semibold mb-2">Coming Soon</h3>
          <p className="text-muted-foreground text-center max-w-md">
            The audit log viewer is currently under development. You will be able to track all 
            admin actions, user activity, and system events here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
