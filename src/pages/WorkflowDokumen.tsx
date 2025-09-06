import React, { useEffect, useState } from 'react';
import { WorkflowDokumenContent } from '@/components/WorkflowDokumen/WorkflowDokumenContent';
import { WorkflowDokumenHeader } from '@/components/WorkflowDokumen/WorkflowDokumenHeader';
import { WorkflowDokumenStats } from '@/components/WorkflowDokumen/WorkflowDokumenStats';
import { TemplateGenerateBulkDialog } from '@/components/DocumentEngine/TemplateGenerateBulkDialog';
import { TemplateManagerDashboard } from '@/components/DocumentEngine/TemplateManagerDashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useParams, useNavigate } from 'react-router-dom';

export default function WorkflowDokumen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('workflow');
  const selectedSiswa = id ?? null;
  const [openBulkDialog, setOpenBulkDialog] = useState(false);

  const handleSelectedSiswaChange = (siswaId: string | null) => {
    if (siswaId) navigate(`/workflow-dokumen/${siswaId}`);
    else navigate('/workflow-dokumen');
  };

  // Basic SEO
  const pageTitle = selectedSiswa ? 'Detail Workflow Dokumen Magang' : 'Workflow Dokumen Magang';
  document.title = `${pageTitle} | LPK UJC`;
  const ensureTag = (sel: string, create: () => HTMLElement) => document.head.querySelector(sel) || document.head.appendChild(create());
  const descEl = ensureTag('meta[name="description"]', () => { const m = document.createElement('meta'); m.setAttribute('name','description'); return m; }) as HTMLMetaElement;
  descEl.setAttribute('content','Kelola dan pantau progress workflow dokumen magang dengan tampilan sederhana dan mudah.');
  const canonEl = ensureTag('link[rel="canonical"]', () => { const l = document.createElement('link'); l.setAttribute('rel','canonical'); return l; }) as HTMLLinkElement;
  canonEl.setAttribute('href', window.location.origin + window.location.pathname);

  return (
    <div className="space-y-6">
      <WorkflowDokumenHeader
        onOpenBulkGenerate={() => setOpenBulkDialog(true)}
      />
      
      <WorkflowDokumenStats />
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="workflow">Workflow Progress</TabsTrigger>
          <TabsTrigger value="templates">Template Manager</TabsTrigger>
        </TabsList>
        
        <TabsContent value="workflow" className="space-y-6">
          <WorkflowDokumenContent
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            selectedSiswa={selectedSiswa}
            onSelectedSiswaChange={handleSelectedSiswaChange}
          />
        </TabsContent>
        
        <TabsContent value="templates" className="space-y-6">
          <TemplateManagerDashboard />
        </TabsContent>
      </Tabs>

      <TemplateGenerateBulkDialog open={openBulkDialog} onOpenChange={setOpenBulkDialog} />
    </div>
  );
}