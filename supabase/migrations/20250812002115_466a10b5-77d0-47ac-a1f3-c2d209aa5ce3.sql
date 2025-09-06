-- Normalize search_path for remaining functions to satisfy linter and harden security

-- initialize_workflow_for_siswa
CREATE OR REPLACE FUNCTION public.initialize_workflow_for_siswa(_siswa_id uuid)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  INSERT INTO public.document_workflows (siswa_magang_id, step_id, status, started_at)
  SELECT _siswa_id, ws.id, 'pending', now()
  FROM public.workflow_steps ws
  WHERE ws.is_active = true
    AND NOT EXISTS (
      SELECT 1 FROM public.document_workflows dw 
      WHERE dw.siswa_magang_id = _siswa_id AND dw.step_id = ws.id
    );
END;
$function$;

-- update_kewajiban_pembayaran
CREATE OR REPLACE FUNCTION public.update_kewajiban_pembayaran()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Update kewajiban_pembayaran when payment is inserted
  IF TG_OP = 'INSERT' AND NEW.item_pembayaran_id IS NOT NULL THEN
    -- Get the nominal_wajib from item_pembayaran to compare
    UPDATE public.pembayaran 
    SET status = CASE 
      WHEN NEW.nominal >= (SELECT nominal_wajib FROM public.item_pembayaran WHERE id = NEW.item_pembayaran_id) 
      THEN 'Lunas'
      ELSE 'Belum Lunas'
    END
    WHERE id = NEW.id;

    INSERT INTO public.kewajiban_pembayaran (siswa_id, item_pembayaran_id, nominal_wajib, nominal_terbayar, sisa_kewajiban, status_lunas)
    SELECT 
      NEW.siswa_id,
      NEW.item_pembayaran_id,
      COALESCE(ip.nominal_wajib, 0),
      NEW.nominal,
      GREATEST(COALESCE(ip.nominal_wajib, 0) - NEW.nominal, 0),
      (COALESCE(ip.nominal_wajib, 0) - NEW.nominal) <= 0
    FROM public.item_pembayaran ip
    WHERE ip.id = NEW.item_pembayaran_id
    ON CONFLICT (siswa_id, item_pembayaran_id)
    DO UPDATE SET
      nominal_terbayar = kewajiban_pembayaran.nominal_terbayar + NEW.nominal,
      sisa_kewajiban = GREATEST(kewajiban_pembayaran.nominal_wajib - (kewajiban_pembayaran.nominal_terbayar + NEW.nominal), 0),
      status_lunas = (kewajiban_pembayaran.nominal_wajib - (kewajiban_pembayaran.nominal_terbayar + NEW.nominal)) <= 0,
      updated_at = now();
  END IF;

  -- Update kewajiban_pembayaran when payment is updated
  IF TG_OP = 'UPDATE' AND NEW.item_pembayaran_id IS NOT NULL THEN
    -- Update payment status based on nominal comparison
    UPDATE public.pembayaran 
    SET status = CASE 
      WHEN NEW.nominal >= (SELECT nominal_wajib FROM public.item_pembayaran WHERE id = NEW.item_pembayaran_id) 
      THEN 'Lunas'
      ELSE 'Belum Lunas'
    END
    WHERE id = NEW.id;

    UPDATE public.kewajiban_pembayaran
    SET 
      nominal_terbayar = nominal_terbayar - COALESCE(OLD.nominal, 0) + NEW.nominal,
      sisa_kewajiban = GREATEST(nominal_wajib - (nominal_terbayar - COALESCE(OLD.nominal, 0) + NEW.nominal), 0),
      status_lunas = (nominal_wajib - (nominal_terbayar - COALESCE(OLD.nominal, 0) + NEW.nominal)) <= 0,
      updated_at = now()
    WHERE siswa_id = NEW.siswa_id AND item_pembayaran_id = NEW.item_pembayaran_id;
  END IF;

  -- Update kewajiban_pembayaran when payment is deleted
  IF TG_OP = 'DELETE' AND OLD.item_pembayaran_id IS NOT NULL THEN
    UPDATE public.kewajiban_pembayaran
    SET 
      nominal_terbayar = nominal_terbayar - OLD.nominal,
      sisa_kewajiban = GREATEST(nominal_wajib - (nominal_terbayar - OLD.nominal), 0),
      status_lunas = (nominal_wajib - (nominal_terbayar - OLD.nominal)) <= 0,
      updated_at = now()
    WHERE siswa_id = OLD.siswa_id AND item_pembayaran_id = OLD.item_pembayaran_id;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$function$;

-- auto_update_payment_status
CREATE OR REPLACE FUNCTION public.auto_update_payment_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Automatically set status based on nominal comparison with item_pembayaran
  IF NEW.item_pembayaran_id IS NOT NULL THEN
    SELECT CASE 
      WHEN NEW.nominal >= ip.nominal_wajib THEN 'Lunas'
      ELSE 'Belum Lunas'
    END INTO NEW.status
    FROM public.item_pembayaran ip
    WHERE ip.id = NEW.item_pembayaran_id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- auto_update_internal_payment_status
CREATE OR REPLACE FUNCTION public.auto_update_internal_payment_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Automatically set status based on nominal comparison with item_pembayaran
  IF NEW.item_pembayaran_id IS NOT NULL THEN
    SELECT CASE 
      WHEN NEW.nominal >= ip.nominal_wajib THEN 'Lunas'
      ELSE 'Belum Lunas'
    END INTO NEW.status
    FROM public.item_pembayaran ip
    WHERE ip.id = NEW.item_pembayaran_id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- sync_pengeluaran_to_arus_kas
CREATE OR REPLACE FUNCTION public.sync_pengeluaran_to_arus_kas()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Handle INSERT
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.arus_kas (
      jenis, 
      kategori, 
      nominal, 
      tanggal, 
      keterangan, 
      referensi_tabel, 
      referensi_id
    ) VALUES (
      'Pengeluaran',
      COALESCE((SELECT nama_kategori FROM public.kategori_pengeluaran WHERE id = NEW.kategori_id), 'Lain-lain'),
      NEW.nominal,
      NEW.tanggal_pengeluaran,
      NEW.nama_pengeluaran || CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      'pengeluaran',
      NEW.id
    );
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE
  IF TG_OP = 'UPDATE' THEN
    UPDATE public.arus_kas SET
      kategori = COALESCE((SELECT nama_kategori FROM public.kategori_pengeluaran WHERE id = NEW.kategori_id), 'Lain-lain'),
      nominal = NEW.nominal,
      tanggal = NEW.tanggal_pengeluaran,
      keterangan = NEW.nama_pengeluaran || CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      updated_at = now()
    WHERE referensi_tabel = 'pengeluaran' AND referensi_id = NEW.id;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.arus_kas 
    WHERE referensi_tabel = 'pengeluaran' AND referensi_id = OLD.id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$function$;

-- sync_internal_payment_to_arus_kas
CREATE OR REPLACE FUNCTION public.sync_internal_payment_to_arus_kas()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Handle INSERT
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.arus_kas (
      jenis, 
      kategori, 
      nominal, 
      tanggal, 
      keterangan, 
      referensi_tabel, 
      referensi_id
    ) VALUES (
      'Pemasukan',
      'Internal Payment',
      NEW.nominal,
      NEW.tanggal_pembayaran,
      COALESCE((SELECT nama_item FROM public.item_pembayaran WHERE id = NEW.item_pembayaran_id), 'Pembayaran') || 
      CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      'internal_payments',
      NEW.id
    );
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE
  IF TG_OP = 'UPDATE' THEN
    UPDATE public.arus_kas SET
      nominal = NEW.nominal,
      tanggal = NEW.tanggal_pembayaran,
      keterangan = COALESCE((SELECT nama_item FROM public.item_pembayaran WHERE id = NEW.item_pembayaran_id), 'Pembayaran') || 
                   CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      updated_at = now()
    WHERE referensi_tabel = 'internal_payments' AND referensi_id = NEW.id;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.arus_kas 
    WHERE referensi_tabel = 'internal_payments' AND referensi_id = OLD.id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$function$;

-- sync_invoice_to_arus_kas
CREATE OR REPLACE FUNCTION public.sync_invoice_to_arus_kas()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Handle INSERT
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.arus_kas (
      jenis, 
      kategori, 
      nominal, 
      tanggal, 
      keterangan, 
      referensi_tabel, 
      referensi_id
    ) VALUES (
      'Pemasukan',
      'Invoice',
      NEW.nominal,
      NEW.tanggal_invoice,
      'Invoice ' || NEW.nomor_invoice || 
      CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      'invoice',
      NEW.id
    );
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE
  IF TG_OP = 'UPDATE' THEN
    UPDATE public.arus_kas SET
      nominal = NEW.nominal,
      tanggal = NEW.tanggal_invoice,
      keterangan = 'Invoice ' || NEW.nomor_invoice || 
                   CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      updated_at = now()
    WHERE referensi_tabel = 'invoice' AND referensi_id = NEW.id;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.arus_kas 
    WHERE referensi_tabel = 'invoice' AND referensi_id = OLD.id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$function$;

-- sync_pemasukan_to_arus_kas
CREATE OR REPLACE FUNCTION public.sync_pemasukan_to_arus_kas()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  -- Handle INSERT
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.arus_kas (
      jenis, 
      kategori, 
      nominal, 
      tanggal, 
      keterangan, 
      referensi_tabel, 
      referensi_id
    ) VALUES (
      'Pemasukan',
      COALESCE((SELECT nama_kategori FROM public.kategori_pemasukan WHERE id = NEW.kategori_id), 'Lain-lain'),
      NEW.nominal,
      NEW.tanggal_pemasukan,
      NEW.nama_pemasukan || CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      'pemasukan',
      NEW.id
    );
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE
  IF TG_OP = 'UPDATE' THEN
    UPDATE public.arus_kas SET
      kategori = COALESCE((SELECT nama_kategori FROM public.kategori_pemasukan WHERE id = NEW.kategori_id), 'Lain-lain'),
      nominal = NEW.nominal,
      tanggal = NEW.tanggal_pemasukan,
      keterangan = NEW.nama_pemasukan || CASE WHEN NEW.keterangan IS NOT NULL THEN ' - ' || NEW.keterangan ELSE '' END,
      updated_at = now()
    WHERE referensi_tabel = 'pemasukan' AND referensi_id = NEW.id;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.arus_kas 
    WHERE referensi_tabel = 'pemasukan' AND referensi_id = OLD.id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$function$;

-- update_updated_at_column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$function$;

-- handle_updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$function$;