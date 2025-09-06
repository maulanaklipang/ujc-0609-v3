-- Secure functions by setting explicit search_path to avoid privilege escalation

-- get_demografi_countries
CREATE OR REPLACE FUNCTION public.get_demografi_countries()
RETURNS TABLE(
  id uuid,
  kode text,
  nama text,
  nama_lokal text,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT id, kode, nama, nama_lokal, is_active, created_at, updated_at
  FROM public.demografi_countries
  WHERE is_active = true
  ORDER BY nama;
$function$;

-- get_provinces_by_country
CREATE OR REPLACE FUNCTION public.get_provinces_by_country(country_code text DEFAULT 'ID')
RETURNS TABLE(
  id uuid,
  country_id uuid,
  kode text,
  nama text,
  nama_lokal text,
  sort_order integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT p.id, p.country_id, p.kode, p.nama, p.nama_lokal, p.sort_order
  FROM public.demografi_provinces p
  JOIN public.demografi_countries c ON p.country_id = c.id
  WHERE c.kode = country_code AND p.is_active = true
  ORDER BY p.sort_order, p.nama;
$function$;

-- get_regencies_by_province
CREATE OR REPLACE FUNCTION public.get_regencies_by_province(province_id_param uuid)
RETURNS TABLE(
  id uuid,
  province_id uuid,
  kode text,
  nama text,
  nama_lokal text,
  sort_order integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT id, province_id, kode, nama, nama_lokal, sort_order
  FROM public.demografi_regencies
  WHERE province_id = province_id_param AND is_active = true
  ORDER BY sort_order, nama;
$function$;

-- get_siswa_magang_document_data
CREATE OR REPLACE FUNCTION public.get_siswa_magang_document_data(_siswa_magang_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  select jsonb_build_object(
    'siswa_magang_id', sm.id,
    'status_magang', sm.status_magang,
    'lokasi', sm.lokasi,
    'siswa', jsonb_build_object(
      'id', s.id,
      'nama', s.nama,
      'nik', s.nik,
      'email', s.email,
      'telepon', s.telepon,
      'alamat', s.alamat,
      'tanggal_lahir', s.tanggal_lahir,
      'tempat_lahir', s.tempat_lahir
    ),
    'perusahaan', jsonb_build_object(
      'id', prsh.id,
      'nama', prsh.nama,
      'kode', prsh.kode
    ),
    'program', jsonb_build_object(
      'id', prg.id,
      'nama', prg.nama,
      'kode', prg.kode
    ),
    'kumiai', jsonb_build_object(
      'id', km.id,
      'nama', km.nama,
      'kode', km.kode
    ),
    'posisi_kerja', jsonb_build_object(
      'id', pk.id,
      'posisi', pk.posisi,
      'kode', pk.kode
    )
  )
  from public.siswa_magang sm
  left join public.siswa s on s.id = sm.siswa_id
  left join public.perusahaan prsh on prsh.id = sm.perusahaan_id
  left join public.program prg on prg.id = sm.program_id
  left join public.kumiai km on km.id = sm.kumiai_id
  left join public.posisi_kerja pk on pk.id = sm.posisi_kerja_id
  where sm.id = _siswa_magang_id;
$function$;

-- create_document_instance_and_link_workflow
CREATE OR REPLACE FUNCTION public.create_document_instance_and_link_workflow(
  _siswa_magang_id uuid,
  _step_id uuid,
  _template_id uuid,
  _status text DEFAULT 'in_review',
  _file_url text DEFAULT NULL,
  _generated_content text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
declare
  v_instance_id uuid;
  v_updated integer;
begin
  insert into public.document_instances (
    siswa_magang_id, template_id, status, file_url, generated_content
  ) values (
    _siswa_magang_id, _template_id, _status::document_instance_status, _file_url, _generated_content
  )
  returning id into v_instance_id;

  update public.document_workflows
  set document_instance_id = v_instance_id,
      status = 'in_progress'::document_workflow_status,
      started_at = coalesce(started_at, now()),
      updated_at = now()
  where siswa_magang_id = _siswa_magang_id
    and step_id = _step_id;

  get diagnostics v_updated = row_count;

  if v_updated = 0 then
    perform public.initialize_workflow_for_siswa(_siswa_magang_id);
    update public.document_workflows
    set document_instance_id = v_instance_id,
        status = 'in_progress'::document_workflow_status,
        started_at = coalesce(started_at, now()),
        updated_at = now()
    where siswa_magang_id = _siswa_magang_id
      and step_id = _step_id;
  end if;

  return v_instance_id;
exception when others then
  raise notice 'create_document_instance_and_link_workflow error: %', sqlerrm;
  raise;
end;
$function$;

-- get_user_with_roles
CREATE OR REPLACE FUNCTION public.get_user_with_roles(_user_id uuid)
RETURNS TABLE(
  id uuid,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  is_active boolean,
  created_at timestamptz,
  updated_at timestamptz,
  roles json
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.email,
        p.full_name,
        p.phone,
        p.avatar_url,
        p.is_active,
        p.created_at,
        p.updated_at,
        COALESCE(
            json_agg(
                json_build_object(
                    'id', ur.id,
                    'role', ur.role,
                    'created_at', ur.created_at
                )
            ) FILTER (WHERE ur.id IS NOT NULL),
            '[]'::json
        ) as roles
    FROM public.profiles p
    LEFT JOIN public.user_roles ur ON ur.user_id = p.id
    WHERE p.id = _user_id
    GROUP BY p.id, p.email, p.full_name, p.phone, p.avatar_url, p.is_active, p.created_at, p.updated_at;
END;
$function$;

-- create_user_with_role
CREATE OR REPLACE FUNCTION public.create_user_with_role(
  _user_id uuid,
  _email text,
  _full_name text,
  _phone text,
  _role app_role,
  _is_active boolean DEFAULT true
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    -- Insert profile first
    INSERT INTO public.profiles (id, email, full_name, phone, is_active)
    VALUES (_user_id, _email, _full_name, _phone, _is_active)
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        phone = EXCLUDED.phone,
        is_active = EXCLUDED.is_active,
        updated_at = now();
    
    -- Remove any existing roles for this user (ensure single role per user)
    DELETE FROM public.user_roles WHERE user_id = _user_id;
    
    -- Insert the new role
    IF _role IS NOT NULL THEN
        INSERT INTO public.user_roles (user_id, role)
        VALUES (_user_id, _role);
    END IF;
    
    RETURN true;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error in create_user_with_role: %', SQLERRM;
    RETURN false;
END;
$function$;

-- has_role
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
    -- Handle null user_id case
    IF _user_id IS NULL THEN
        RETURN false;
    END IF;
    
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        WHERE ur.user_id = _user_id 
          AND ur.role = _role
    );
EXCEPTION WHEN OTHERS THEN
    -- Log error and return false for safety
    RAISE NOTICE 'Error in has_role function: %', SQLERRM;
    RETURN false;
END;
$function$;

-- user_has_permission
CREATE OR REPLACE FUNCTION public.user_has_permission(_user_id uuid, _permission_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_role_assignments ura
    JOIN public.role_permissions rp ON ura.role_id = rp.role_id
    JOIN public.permissions p ON rp.permission_id = p.id
    WHERE ura.user_id = _user_id 
      AND ura.is_active = true
      AND p.name = _permission_name
      AND p.is_active = true
  );
$function$;

-- get_user_permissions
CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_id uuid)
RETURNS TABLE(permission_name text, display_name text, module text, action text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT DISTINCT p.name, p.display_name, p.module, p.action
  FROM public.user_role_assignments ura
  JOIN public.role_permissions rp ON ura.role_id = rp.role_id
  JOIN public.permissions p ON rp.permission_id = p.id
  WHERE ura.user_id = _user_id 
    AND ura.is_active = true
    AND p.is_active = true
  ORDER BY p.module, p.action;
$function$;