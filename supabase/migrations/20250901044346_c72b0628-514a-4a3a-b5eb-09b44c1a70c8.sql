-- Fix security issues identified by the linter

-- 1. Fix the view to not use SECURITY DEFINER
DROP VIEW IF EXISTS public.siswa_magang_data_quality;
CREATE VIEW public.siswa_magang_data_quality AS
SELECT 
  COUNT(*) as total_records,
  COUNT(CASE WHEN siswa_id IS NOT NULL THEN 1 END) as records_with_siswa,
  COUNT(CASE WHEN kumiai_id IS NOT NULL THEN 1 END) as records_with_kumiai,
  COUNT(CASE WHEN perusahaan_id IS NOT NULL THEN 1 END) as records_with_perusahaan,
  COUNT(CASE WHEN demografi_province_id IS NOT NULL THEN 1 END) as records_with_province,
  COUNT(CASE WHEN demografi_regency_id IS NOT NULL THEN 1 END) as records_with_regency,
  ROUND(
    (COUNT(CASE WHEN siswa_id IS NOT NULL AND demografi_province_id IS NOT NULL THEN 1 END)::numeric / 
     NULLIF(COUNT(*), 0)) * 100, 2
  ) as data_quality_score
FROM public.siswa_magang;

-- 2. Fix the function to set proper search path
CREATE OR REPLACE FUNCTION public.validate_siswa_magang_data()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Ensure required fields are present
  IF NEW.siswa_id IS NULL THEN
    RAISE EXCEPTION 'siswa_id cannot be null';
  END IF;
  
  IF NEW.status_magang IS NULL OR NEW.status_magang = '' THEN
    RAISE EXCEPTION 'status_magang cannot be null or empty';
  END IF;
  
  -- Set default province if missing (Jakarta)
  IF NEW.demografi_province_id IS NULL THEN
    SELECT id INTO NEW.demografi_province_id 
    FROM public.demografi_provinces 
    WHERE kode = 'ID-JK' 
    LIMIT 1;
  END IF;
  
  RETURN NEW;
END;
$$;