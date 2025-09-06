-- 1) Create public-read bucket for document templates (idempotent)
insert into storage.buckets (id, name, public)
values ('document-templates', 'document-templates', true)
on conflict (id) do nothing;

-- 2) Storage RLS policies for document-templates bucket
-- Public read
do $$
begin
  if not exists (
    select 1 from pg_policies 
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read document-templates'
  ) then
    create policy "Public read document-templates"
      on storage.objects for select
      using (bucket_id = 'document-templates');
  end if;
end $$;

-- Admin-only write policies (insert/update/delete)
do $$
begin
  if not exists (
    select 1 from pg_policies 
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin can insert document-templates'
  ) then
    create policy "Admin can insert document-templates"
      on storage.objects for insert
      with check (
        bucket_id = 'document-templates' and public.has_role(auth.uid(), 'admin'::public.app_role)
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies 
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin can update document-templates'
  ) then
    create policy "Admin can update document-templates"
      on storage.objects for update
      using (
        bucket_id = 'document-templates' and public.has_role(auth.uid(), 'admin'::public.app_role)
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies 
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Admin can delete document-templates'
  ) then
    create policy "Admin can delete document-templates"
      on storage.objects for delete
      using (
        bucket_id = 'document-templates' and public.has_role(auth.uid(), 'admin'::public.app_role)
      );
  end if;
end $$;

-- 3) Seed 4 core templates if missing
with ins as (
  insert into public.document_templates (title, description, template_type, is_active, order_index, variables)
  select * from (
    values
      ('Riwayat Hidup Peserta Magang', 'Template CV/riwayat hidup', 'image', true, 1, '{}'::jsonb),
      ('Brosur Sending Organization dan Company Profile', 'Brosur SO & company profile', 'image', true, 3, '{}'::jsonb),
      ('Persetujuan Penanganan Informasi Pribadi', 'Consent informasi pribadi', 'image', true, 4, '{}'::jsonb),
      ('Surat Pernyataan Peserta Magang', 'Surat pernyataan (3 halaman)', 'image', true, 5, '{}'::jsonb)
  ) as v(title, description, template_type, is_active, order_index, variables)
  where not exists (
    select 1 from public.document_templates dt where dt.title = v.title
  )
  returning title, id
)
select * from ins;

-- 4) Link templates to workflow_steps by matching titles (idempotent)
-- Riwayat Hidup Peserta Magang
update public.workflow_steps ws
set template_id = dt.id, updated_at = now()
from public.document_templates dt
where ws.title ilike 'Riwayat Hidup Peserta Magang' and dt.title = 'Riwayat Hidup Peserta Magang'
  and (ws.template_id is distinct from dt.id);

-- Brosur SO & Company Profile
update public.workflow_steps ws
set template_id = dt.id, updated_at = now()
from public.document_templates dt
where ws.title ilike 'Brosur Sending Organization dan Company Profile' and dt.title = 'Brosur Sending Organization dan Company Profile'
  and (ws.template_id is distinct from dt.id);

-- Persetujuan Penanganan Informasi Pribadi
update public.workflow_steps ws
set template_id = dt.id, updated_at = now()
from public.document_templates dt
where ws.title ilike 'Persetujuan Penanganan Informasi Pribadi' and dt.title = 'Persetujuan Penanganan Informasi Pribadi'
  and (ws.template_id is distinct from dt.id);

-- Surat Pernyataan Peserta Magang
update public.workflow_steps ws
set template_id = dt.id, updated_at = now()
from public.document_templates dt
where ws.title ilike 'Surat Pernyataan Peserta Magang' and dt.title = 'Surat Pernyataan Peserta Magang'
  and (ws.template_id is distinct from dt.id);
