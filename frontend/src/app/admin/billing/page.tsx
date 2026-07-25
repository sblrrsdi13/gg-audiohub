"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  CreditCard, Loader2, Download, Search, CheckCircle2, AlertCircle, Clock
} from "lucide-react";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { formatDistanceToNow, format } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface PaymentItem {
  id: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  invoiceNumber: string;
  paidAt: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
}

interface SubscriptionItem {
  id: string;
  plan: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  user: { id: string; name: string; email: string };
}

export default function AdminBillingPage() {
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [subsPage, setSubsPage] = useState(1);
  const [activeTab, setActiveTab] = useState("subscriptions");

  const { data: paymentsData, isLoading: paymentsLoading } = useQuery<{ payments: PaymentItem[], total: number, page: number, limit: number, totalPages: number }>({
    queryKey: ["admin-payments", paymentsPage],
    queryFn: () => apiFetch(`/admin/payments?page=${paymentsPage}&limit=10`),
  });

  const { data: subsData, isLoading: subsLoading } = useQuery<{ subscriptions: SubscriptionItem[], total: number, page: number, limit: number, totalPages: number }>({
    queryKey: ["admin-subscriptions", subsPage],
    queryFn: () => apiFetch(`/admin/subscriptions?page=${subsPage}&limit=10`),
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
      case "PAID":
        return <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="mr-1 h-3 w-3" /> {status}</Badge>;
      case "PENDING":
        return <Badge variant="secondary" className="bg-amber-500/10 text-amber-500"><Clock className="mr-1 h-3 w-3" /> {status}</Badge>;
      case "FAILED":
      case "CANCELLED":
      case "EXPIRED":
        return <Badge variant="destructive" className="bg-red-500/10 text-red-500"><AlertCircle className="mr-1 h-3 w-3" /> {status}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case "PRO":
        return <Badge className="bg-purple-500/10 text-purple-400 hover:bg-purple-500/20">PRO</Badge>;
      case "ENTERPRISE":
        return <Badge className="bg-blue-500/10 text-blue-400 hover:bg-blue-500/20">ENTERPRISE</Badge>;
      default:
        return <Badge variant="outline">{plan}</Badge>;
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: currency }).format(amount);
  };

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
          <CreditCard className="h-8 w-8" />
          Billing & Plans
        </h1>
        <p className="text-muted-foreground">
          Manage subscriptions, manual plan upgrades, and payment history.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="payments">Payment History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="subscriptions" className="space-y-4">
          <Card className="border-none shadow-none overflow-hidden bg-transparent rounded-none">
            <CardHeader className="pb-3 px-6">
              <CardTitle>Active Subscriptions</CardTitle>
              <CardDescription>View all user subscription plans and expiration dates.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">User</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Plan</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Status</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Period Start</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Period End</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {subsLoading ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                        </td>
                      </tr>
                    ) : !subsData?.subscriptions?.length ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                          No subscriptions found
                        </td>
                      </tr>
                    ) : (
                      subsData.subscriptions.map((sub) => (
                        <tr key={sub.id} className="hover:bg-white/[0.02] transition-colors bg-[#0f1115]">
                          <td className="px-6 py-5">
                            <div>
                              <p className="font-medium text-[13px] text-gray-200">{sub.user?.name}</p>
                              <p className="text-[12px] text-gray-400">{sub.user?.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-5">{getPlanBadge(sub.plan)}</td>
                          <td className="px-6 py-5">{getStatusBadge(sub.status)}</td>
                          <td className="px-6 py-5 text-gray-400 text-[12px]">
                            {format(new Date(sub.currentPeriodStart), "PPP")}
                          </td>
                          <td className="px-6 py-5 text-gray-400 text-[12px]">
                            {format(new Date(sub.currentPeriodEnd), "PPP")}
                            {sub.cancelAtPeriodEnd && <span className="block text-red-400 mt-1">(Cancels at end)</span>}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              {subsData && subsData.totalPages > 1 && (
                <div className="p-4 border-t border-border/30">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground order-2 sm:order-1">
                      Showing {((subsData.page - 1) * subsData.limit) + 1} - {Math.min(subsData.page * subsData.limit, subsData.total)} of {subsData.total}
                    </p>
                    <div className="order-1 sm:order-2 w-full sm:w-auto flex justify-center sm:justify-end">
                      <DataTablePagination 
                        totalItems={subsData.total}
                        itemsPerPage={subsData.limit}
                        currentPage={subsPage}
                        setCurrentPage={setSubsPage}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="payments" className="space-y-4">
          <Card className="border-none shadow-none overflow-hidden bg-transparent rounded-none">
            <CardHeader className="pb-3 px-6">
              <CardTitle>Payment History</CardTitle>
              <CardDescription>View all transactions and invoices across the platform.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Invoice</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">User</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Amount</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Provider</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Status</th>
                      <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {paymentsLoading ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                        </td>
                      </tr>
                    ) : !paymentsData?.payments?.length ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                          No payment history found
                        </td>
                      </tr>
                    ) : (
                      paymentsData.payments.map((payment) => (
                        <tr key={payment.id} className="hover:bg-white/[0.02] transition-colors bg-[#0f1115]">
                          <td className="px-6 py-5 font-mono text-[12px] text-gray-200">{payment.invoiceNumber}</td>
                          <td className="px-6 py-5">
                            <div>
                              <p className="font-medium text-[13px] text-gray-200">{payment.user?.name}</p>
                              <p className="text-[12px] text-gray-400">{payment.user?.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-5 font-medium text-gray-200">
                            {formatCurrency(payment.amount, payment.currency)}
                          </td>
                          <td className="px-6 py-5 text-[12px] capitalize text-gray-400">{payment.provider.toLowerCase()}</td>
                          <td className="px-6 py-5">{getStatusBadge(payment.status)}</td>
                          <td className="px-6 py-5 text-gray-400 text-[12px]">
                            {format(new Date(payment.createdAt), "PPP")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              {paymentsData && paymentsData.totalPages > 1 && (
                <div className="p-4 border-t border-border/30">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground order-2 sm:order-1">
                      Showing {((paymentsData.page - 1) * paymentsData.limit) + 1} - {Math.min(paymentsData.page * paymentsData.limit, paymentsData.total)} of {paymentsData.total}
                    </p>
                    <div className="order-1 sm:order-2 w-full sm:w-auto flex justify-center sm:justify-end">
                      <DataTablePagination 
                        totalItems={paymentsData.total}
                        itemsPerPage={paymentsData.limit}
                        currentPage={paymentsPage}
                        setCurrentPage={setPaymentsPage}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
