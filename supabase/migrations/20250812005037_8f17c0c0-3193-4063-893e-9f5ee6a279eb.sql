-- Make views run with invoker's rights to honor RLS and user privileges
ALTER VIEW IF EXISTS public.workflow_document_progress SET (security_invoker = true);
ALTER VIEW IF EXISTS public.workflow_document_status_details SET (security_invoker = true);
