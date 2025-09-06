
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Eye } from "lucide-react";
import { useJobOrder } from '@/hooks/useJobOrder';
import { JobOrderDetailTab } from '@/components/JobOrderDetailTab';
import { JobOrderDataPesertaTab } from '@/components/JobOrderDataPesertaTab';

export default function JobOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { jobOrders, isLoading } = useJobOrder();
  
  const jobOrder = jobOrders?.find(jo => jo.id === id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg font-semibold text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!jobOrder) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-lg font-semibold text-gray-500">Job Order tidak ditemukan</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-6 space-y-8 animate-fade-in">
        {/* Modern Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 rounded-3xl blur-xl"></div>
          <div className="relative bg-card/80 backdrop-blur-xl border border-border/50 rounded-3xl p-8 shadow-lg">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(-1)}
                  className="group flex items-center gap-3 px-4 py-2 rounded-xl hover:bg-primary/10 transition-all duration-300 hover:scale-105 hover:shadow-md"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
                  Kembali
                </Button>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-primary to-primary/80 rounded-2xl shadow-lg">
                  <Eye className="w-8 h-8 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    Detail Job Order
                  </h1>
                  <p className="text-muted-foreground font-medium mt-1">
                    Kelola data peserta untuk job order terpilih
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modern Tabs */}
        <Tabs defaultValue="detail" className="w-full">
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl blur-sm"></div>
            <TabsList className="relative grid w-full max-w-2xl mx-auto grid-cols-2 p-2 bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl shadow-lg">
              <TabsTrigger 
                value="detail" 
                className="group relative rounded-xl px-8 py-4 font-semibold transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/90 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg hover:bg-muted/50"
              >
                <span className="relative z-10">Detail Job Order</span>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </TabsTrigger>
              <TabsTrigger 
                value="peserta"
                className="group relative rounded-xl px-8 py-4 font-semibold transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-primary/90 data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg hover:bg-muted/50"
              >
                <span className="relative z-10">Data Peserta</span>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="detail" className="mt-8 animate-fade-in">
            <JobOrderDetailTab jobOrder={jobOrder} />
          </TabsContent>
          
          <TabsContent value="peserta" className="mt-8 animate-fade-in">
            <JobOrderDataPesertaTab jobOrder={jobOrder} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
