-- Finalize search_path hardening for remaining functions

-- prevent_multiple_roles
CREATE OR REPLACE FUNCTION public.prevent_multiple_roles()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
    -- Check if user already has a role
    IF EXISTS (
      SELECT 1 
      FROM public.user_roles 
      WHERE user_id = NEW.user_id 
        AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) THEN
        RAISE EXCEPTION 'User can only have one role. Please update the existing role instead of adding a new one.';
    END IF;
    RETURN NEW;
END;
$function$;

-- calculate_invoice_total
CREATE OR REPLACE FUNCTION public.calculate_invoice_total(invoice_uuid uuid)
RETURNS numeric
LANGUAGE sql
STABLE
SET search_path = public
AS $function$
  SELECT COALESCE(SUM(nominal_fee), 0)
  FROM public.invoice_items
  WHERE invoice_id = invoice_uuid;
$function$;