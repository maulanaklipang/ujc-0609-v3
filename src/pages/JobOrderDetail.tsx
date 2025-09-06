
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
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Detail Job Order</h1>
            <p className="text-muted-foreground">Kelola data peserta untuk job order terpilih</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="detail" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto">
          <TabsTrigger 
            value="detail" 
            className="flex-1 text-center px-4 py-3 whitespace-nowrap overflow-hidden text-ellipsis"
          >
            Detail Job Order
          </TabsTrigger>
          <TabsTrigger 
            value="peserta" 
            className="flex-1 text-center px-4 py-3 whitespace-nowrap overflow-hidden text-ellipsis"
          >
            Data Peserta
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="detail" className="mt-6">
          <JobOrderDetailTab jobOrder={jobOrder} />
        </TabsContent>
        
        <TabsContent value="peserta" className="mt-6">
          <JobOrderDataPesertaTab jobOrder={jobOrder} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
