-- Fix data quality issues and add proper constraints
-- 1. First, create a data migration to populate missing province data for existing records
UPDATE public.siswa_magang 
SET demografi_province_id = (
  SELECT id FROM public.demografi_provinces 
  WHERE kode = 'ID-JK' -- Jakarta as default for missing data
  LIMIT 1
)
WHERE demografi_province_id IS NULL;

-- 2. Add better RLS policies for data integrity
-- Drop existing policies that might be too permissive
DROP POLICY IF EXISTS "Authenticated users can insert siswa_magang" ON public.siswa_magang;
DROP POLICY IF EXISTS "Authenticated users can update siswa_magang" ON public.siswa_magang;

-- Create new policies with better validation
CREATE POLICY "Allow authenticated users to insert valid siswa_magang" 
ON public.siswa_magang 
FOR INSERT 
TO authenticated 
WITH CHECK (
  siswa_id IS NOT NULL AND
  demografi_province_id IS NOT NULL AND
  status_magang IS NOT NULL
);

CREATE POLICY "Allow authenticated users to update valid siswa_magang" 
ON public.siswa_magang 
FOR UPDATE 
TO authenticated 
USING (true)
WITH CHECK (
  siswa_id IS NOT NULL AND
  status_magang IS NOT NULL
);

-- 3. Create function to validate siswa magang data before insert/update
CREATE OR REPLACE FUNCTION public.validate_siswa_magang_data()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

-- 4. Create trigger to validate data on insert/update
DROP TRIGGER IF EXISTS validate_siswa_magang_trigger ON public.siswa_magang;
CREATE TRIGGER validate_siswa_magang_trigger
  BEFORE INSERT OR UPDATE ON public.siswa_magang
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_siswa_magang_data();

-- 5. Create view for data quality monitoring
CREATE OR REPLACE VIEW public.siswa_magang_data_quality AS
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

-- 6. Grant access to the view
GRANT SELECT ON public.siswa_magang_data_quality TO authenticated;