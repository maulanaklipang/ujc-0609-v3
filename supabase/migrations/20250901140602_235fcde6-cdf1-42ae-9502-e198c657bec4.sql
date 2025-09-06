-- Add RLS policies for consistent data access across all tables

-- Kumiai policies (allow authenticated users to view, admins to manage)
CREATE POLICY "Allow authenticated users to view kumiai" ON public.kumiai
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage kumiai" ON public.kumiai  
FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Perusahaan policies (allow authenticated users to view, admins to manage)
CREATE POLICY "Allow authenticated users to view perusahaan" ON public.perusahaan
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage perusahaan" ON public.perusahaan
FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Program policies (allow authenticated users to view, admins to manage)
CREATE POLICY "Allow authenticated users to view program" ON public.program
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage program" ON public.program
FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));