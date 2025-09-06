export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      arus_kas: {
        Row: {
          created_at: string | null
          id: string
          jenis: string
          kategori: string
          keterangan: string | null
          nominal: number
          referensi_id: string | null
          referensi_tabel: string | null
          tanggal: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          jenis: string
          kategori: string
          keterangan?: string | null
          nominal: number
          referensi_id?: string | null
          referensi_tabel?: string | null
          tanggal?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          jenis?: string
          kategori?: string
          keterangan?: string | null
          nominal?: number
          referensi_id?: string | null
          referensi_tabel?: string | null
          tanggal?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cv_keterampilan: {
        Row: {
          created_at: string
          cv_riwayat_hidup_id: string
          id: string
          jenis_kerja: string | null
          jenis_pekerjaan: string | null
          pengalaman_tahun: number | null
          target_tahun: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cv_riwayat_hidup_id: string
          id?: string
          jenis_kerja?: string | null
          jenis_pekerjaan?: string | null
          pengalaman_tahun?: number | null
          target_tahun?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cv_riwayat_hidup_id?: string
          id?: string
          jenis_kerja?: string | null
          jenis_pekerjaan?: string | null
          pengalaman_tahun?: number | null
          target_tahun?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_keterampilan_cv_riwayat_hidup_id_fkey"
            columns: ["cv_riwayat_hidup_id"]
            isOneToOne: false
            referencedRelation: "cv_riwayat_hidup"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_pendidikan: {
        Row: {
          created_at: string
          cv_riwayat_hidup_id: string
          id: string
          jangka_waktu_dari: string | null
          jangka_waktu_sampai: string | null
          nama_sekolah: string
          tingkat_sekolah: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cv_riwayat_hidup_id: string
          id?: string
          jangka_waktu_dari?: string | null
          jangka_waktu_sampai?: string | null
          nama_sekolah: string
          tingkat_sekolah?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cv_riwayat_hidup_id?: string
          id?: string
          jangka_waktu_dari?: string | null
          jangka_waktu_sampai?: string | null
          nama_sekolah?: string
          tingkat_sekolah?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_pendidikan_cv_riwayat_hidup_id_fkey"
            columns: ["cv_riwayat_hidup_id"]
            isOneToOne: false
            referencedRelation: "cv_riwayat_hidup"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_pengalaman_jepang: {
        Row: {
          created_at: string
          cv_riwayat_hidup_id: string
          id: string
          jika_pernah_bekerja: boolean | null
          masa_bekerja_dari: string | null
          masa_bekerja_sampai: string | null
          masa_pulang_dari: string | null
          masa_pulang_sampai: string | null
          pernah_ke_jepang: boolean | null
          sertifikat_eligibilitas: boolean | null
          status_tinggal: string | null
          tipe_lembaga_d: boolean | null
          tipe_lembaga_e: boolean | null
          tipe_lembaga_f: boolean | null
          tipe_perusahaan_a: boolean | null
          tipe_perusahaan_b: boolean | null
          tipe_perusahaan_c: boolean | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cv_riwayat_hidup_id: string
          id?: string
          jika_pernah_bekerja?: boolean | null
          masa_bekerja_dari?: string | null
          masa_bekerja_sampai?: string | null
          masa_pulang_dari?: string | null
          masa_pulang_sampai?: string | null
          pernah_ke_jepang?: boolean | null
          sertifikat_eligibilitas?: boolean | null
          status_tinggal?: string | null
          tipe_lembaga_d?: boolean | null
          tipe_lembaga_e?: boolean | null
          tipe_lembaga_f?: boolean | null
          tipe_perusahaan_a?: boolean | null
          tipe_perusahaan_b?: boolean | null
          tipe_perusahaan_c?: boolean | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cv_riwayat_hidup_id?: string
          id?: string
          jika_pernah_bekerja?: boolean | null
          masa_bekerja_dari?: string | null
          masa_bekerja_sampai?: string | null
          masa_pulang_dari?: string | null
          masa_pulang_sampai?: string | null
          pernah_ke_jepang?: boolean | null
          sertifikat_eligibilitas?: boolean | null
          status_tinggal?: string | null
          tipe_lembaga_d?: boolean | null
          tipe_lembaga_e?: boolean | null
          tipe_lembaga_f?: boolean | null
          tipe_perusahaan_a?: boolean | null
          tipe_perusahaan_b?: boolean | null
          tipe_perusahaan_c?: boolean | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_pengalaman_jepang_cv_riwayat_hidup_id_fkey"
            columns: ["cv_riwayat_hidup_id"]
            isOneToOne: false
            referencedRelation: "cv_riwayat_hidup"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_pengalaman_kerja: {
        Row: {
          created_at: string
          cv_riwayat_hidup_id: string
          id: string
          jangka_waktu_dari: string | null
          jangka_waktu_sampai: string | null
          jenis_pekerjaan: string | null
          nama_perusahaan: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          cv_riwayat_hidup_id: string
          id?: string
          jangka_waktu_dari?: string | null
          jangka_waktu_sampai?: string | null
          jenis_pekerjaan?: string | null
          nama_perusahaan?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          cv_riwayat_hidup_id?: string
          id?: string
          jangka_waktu_dari?: string | null
          jangka_waktu_sampai?: string | null
          jenis_pekerjaan?: string | null
          nama_perusahaan?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_pengalaman_kerja_cv_riwayat_hidup_id_fkey"
            columns: ["cv_riwayat_hidup_id"]
            isOneToOne: false
            referencedRelation: "cv_riwayat_hidup"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_riwayat_hidup: {
        Row: {
          alamat_sekarang: string | null
          bahasa_ibu: string | null
          bulan: number | null
          created_at: string
          hari: number | null
          id: string
          jenis_kelamin: string | null
          kewarganegaraan: string | null
          nama_kanji: string | null
          nama_romawi: string | null
          siswa_magang_id: string
          tahun: number | null
          tanggal_dibuat: string | null
          tanggal_lahir: string | null
          updated_at: string
        }
        Insert: {
          alamat_sekarang?: string | null
          bahasa_ibu?: string | null
          bulan?: number | null
          created_at?: string
          hari?: number | null
          id?: string
          jenis_kelamin?: string | null
          kewarganegaraan?: string | null
          nama_kanji?: string | null
          nama_romawi?: string | null
          siswa_magang_id: string
          tahun?: number | null
          tanggal_dibuat?: string | null
          tanggal_lahir?: string | null
          updated_at?: string
        }
        Update: {
          alamat_sekarang?: string | null
          bahasa_ibu?: string | null
          bulan?: number | null
          created_at?: string
          hari?: number | null
          id?: string
          jenis_kelamin?: string | null
          kewarganegaraan?: string | null
          nama_kanji?: string | null
          nama_romawi?: string | null
          siswa_magang_id?: string
          tahun?: number | null
          tanggal_dibuat?: string | null
          tanggal_lahir?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      demografi_countries: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          kode: string
          nama: string
          nama_lokal: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kode: string
          nama: string
          nama_lokal?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kode?: string
          nama?: string
          nama_lokal?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      demografi_provinces: {
        Row: {
          country_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          kode: string
          nama: string
          nama_lokal: string | null
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          country_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kode: string
          nama: string
          nama_lokal?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          country_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kode?: string
          nama?: string
          nama_lokal?: string | null
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demografi_provinces_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "demografi_countries"
            referencedColumns: ["id"]
          },
        ]
      }
      demografi_regencies: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          kode: string
          nama: string
          nama_lokal: string | null
          province_id: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kode: string
          nama: string
          nama_lokal?: string | null
          province_id: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          kode?: string
          nama?: string
          nama_lokal?: string | null
          province_id?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "demografi_regencies_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "demografi_provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      document_instances: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          file_url: string | null
          generated_content: string | null
          id: string
          notes: string | null
          siswa_magang_id: string
          status: Database["public"]["Enums"]["document_instance_status"]
          template_id: string | null
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          file_url?: string | null
          generated_content?: string | null
          id?: string
          notes?: string | null
          siswa_magang_id: string
          status?: Database["public"]["Enums"]["document_instance_status"]
          template_id?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          file_url?: string | null
          generated_content?: string | null
          id?: string
          notes?: string | null
          siswa_magang_id?: string
          status?: Database["public"]["Enums"]["document_instance_status"]
          template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_instances_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "siswa_magang"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_instances_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_progress"
            referencedColumns: ["siswa_magang_id"]
          },
          {
            foreignKeyName: "document_instances_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_status_details"
            referencedColumns: ["siswa_magang_id"]
          },
          {
            foreignKeyName: "document_instances_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_template_fields: {
        Row: {
          align: string | null
          color: string | null
          created_at: string
          data_path: string | null
          field_key: string
          font_family: string | null
          font_size: number | null
          font_style: string | null
          height: number | null
          id: string
          label: string | null
          page_number: number
          template_id: string
          transform: string | null
          type: string
          updated_at: string
          width: number | null
          x: number
          y: number
        }
        Insert: {
          align?: string | null
          color?: string | null
          created_at?: string
          data_path?: string | null
          field_key: string
          font_family?: string | null
          font_size?: number | null
          font_style?: string | null
          height?: number | null
          id?: string
          label?: string | null
          page_number?: number
          template_id: string
          transform?: string | null
          type?: string
          updated_at?: string
          width?: number | null
          x: number
          y: number
        }
        Update: {
          align?: string | null
          color?: string | null
          created_at?: string
          data_path?: string | null
          field_key?: string
          font_family?: string | null
          font_size?: number | null
          font_style?: string | null
          height?: number | null
          id?: string
          label?: string | null
          page_number?: number
          template_id?: string
          transform?: string | null
          type?: string
          updated_at?: string
          width?: number | null
          x?: number
          y?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_template_fields_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_template_pages: {
        Row: {
          created_at: string
          height_px: number | null
          id: string
          image_url: string
          page_number: number
          template_id: string
          updated_at: string
          width_px: number | null
        }
        Insert: {
          created_at?: string
          height_px?: number | null
          id?: string
          image_url: string
          page_number: number
          template_id: string
          updated_at?: string
          width_px?: number | null
        }
        Update: {
          created_at?: string
          height_px?: number | null
          id?: string
          image_url?: string
          page_number?: number
          template_id?: string
          updated_at?: string
          width_px?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "document_template_pages_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          order_index: number
          template_content: string | null
          template_type: string
          title: string
          updated_at: string
          variables: Json
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          order_index?: number
          template_content?: string | null
          template_type?: string
          title: string
          updated_at?: string
          variables?: Json
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          order_index?: number
          template_content?: string | null
          template_type?: string
          title?: string
          updated_at?: string
          variables?: Json
        }
        Relationships: []
      }
      document_workflows: {
        Row: {
          completed_at: string | null
          created_at: string
          document_instance_id: string | null
          id: string
          notes: string | null
          siswa_magang_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["document_workflow_status"]
          step_id: string
          updated_at: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          document_instance_id?: string | null
          id?: string
          notes?: string | null
          siswa_magang_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["document_workflow_status"]
          step_id: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          document_instance_id?: string | null
          id?: string
          notes?: string | null
          siswa_magang_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["document_workflow_status"]
          step_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_workflows_document_instance_id_fkey"
            columns: ["document_instance_id"]
            isOneToOne: false
            referencedRelation: "document_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_workflows_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "siswa_magang"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_workflows_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_progress"
            referencedColumns: ["siswa_magang_id"]
          },
          {
            foreignKeyName: "document_workflows_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_status_details"
            referencedColumns: ["siswa_magang_id"]
          },
          {
            foreignKeyName: "document_workflows_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_status_details"
            referencedColumns: ["step_id"]
          },
          {
            foreignKeyName: "document_workflows_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "workflow_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_payments: {
        Row: {
          created_at: string | null
          id: string
          item_pembayaran_id: string
          keterangan: string | null
          metode_pembayaran: string | null
          nominal: number
          siswa_id: string
          status: string | null
          tanggal_pembayaran: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          item_pembayaran_id: string
          keterangan?: string | null
          metode_pembayaran?: string | null
          nominal: number
          siswa_id: string
          status?: string | null
          tanggal_pembayaran?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          item_pembayaran_id?: string
          keterangan?: string | null
          metode_pembayaran?: string | null
          nominal?: number
          siswa_id?: string
          status?: string | null
          tanggal_pembayaran?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "internal_payments_item_pembayaran_id_fkey"
            columns: ["item_pembayaran_id"]
            isOneToOne: false
            referencedRelation: "item_pembayaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_payments_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice: {
        Row: {
          created_at: string | null
          id: string
          keterangan: string | null
          kumiai_id: string
          nominal: number
          nomor_invoice: string
          status: Database["public"]["Enums"]["invoice_status"] | null
          tanggal_invoice: string
          tanggal_jatuh_tempo: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          keterangan?: string | null
          kumiai_id: string
          nominal: number
          nomor_invoice: string
          status?: Database["public"]["Enums"]["invoice_status"] | null
          tanggal_invoice?: string
          tanggal_jatuh_tempo?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          keterangan?: string | null
          kumiai_id?: string
          nominal?: number
          nomor_invoice?: string
          status?: Database["public"]["Enums"]["invoice_status"] | null
          tanggal_invoice?: string
          tanggal_jatuh_tempo?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_kumiai_id_fkey"
            columns: ["kumiai_id"]
            isOneToOne: false
            referencedRelation: "kumiai"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          created_at: string | null
          id: string
          invoice_id: string
          keterangan: string | null
          nominal_fee: number
          siswa_magang_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          invoice_id: string
          keterangan?: string | null
          nominal_fee: number
          siswa_magang_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          invoice_id?: string
          keterangan?: string | null
          nominal_fee?: number
          siswa_magang_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoice"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "siswa_magang"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_progress"
            referencedColumns: ["siswa_magang_id"]
          },
          {
            foreignKeyName: "invoice_items_siswa_magang_id_fkey"
            columns: ["siswa_magang_id"]
            isOneToOne: false
            referencedRelation: "workflow_document_status_details"
            referencedColumns: ["siswa_magang_id"]
          },
        ]
      }
      invoice_settings: {
        Row: {
          created_at: string
          id: string
          item_pembayaran: string
          kumiai_id: string
          nominal_base: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_pembayaran: string
          kumiai_id: string
          nominal_base?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_pembayaran?: string
          kumiai_id?: string
          nominal_base?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_settings_kumiai_id_fkey"
            columns: ["kumiai_id"]
            isOneToOne: false
            referencedRelation: "kumiai"
            referencedColumns: ["id"]
          },
        ]
      }
      item_pembayaran: {
        Row: {
          created_at: string | null
          deskripsi: string | null
          id: string
          is_active: boolean | null
          nama_item: string
          nominal_wajib: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          is_active?: boolean | null
          nama_item: string
          nominal_wajib?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          is_active?: boolean | null
          nama_item?: string
          nominal_wajib?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      jenis_kerja: {
        Row: {
          created_at: string | null
          deskripsi: string | null
          gaji_maksimal: number | null
          gaji_minimal: number | null
          id: string
          kategori: string | null
          kode: string
          nama: string
          syarat_pendidikan: string | null
          tingkat_kesulitan:
            | Database["public"]["Enums"]["tingkat_kesulitan"]
            | null
          total_posisi: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deskripsi?: string | null
          gaji_maksimal?: number | null
          gaji_minimal?: number | null
          id?: string
          kategori?: string | null
          kode: string
          nama: string
          syarat_pendidikan?: string | null
          tingkat_kesulitan?:
            | Database["public"]["Enums"]["tingkat_kesulitan"]
            | null
          total_posisi?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deskripsi?: string | null
          gaji_maksimal?: number | null
          gaji_minimal?: number | null
          id?: string
          kategori?: string | null
          kode?: string
          nama?: string
          syarat_pendidikan?: string | null
          tingkat_kesulitan?:
            | Database["public"]["Enums"]["tingkat_kesulitan"]
            | null
          total_posisi?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      job_order_peserta: {
        Row: {
          created_at: string
          id: string
          job_order_id: string
          keterangan: string | null
          siswa_id: string
          status: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_order_id: string
          keterangan?: string | null
          siswa_id: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          job_order_id?: string
          keterangan?: string | null
          siswa_id?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_order_peserta_job_order_id_fkey"
            columns: ["job_order_id"]
            isOneToOne: false
            referencedRelation: "job_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_order_peserta_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      job_orders: {
        Row: {
          catatan: string | null
          created_at: string
          id: string
          jenis_kerja_id: string | null
          kumiai_id: string | null
          kuota: number | null
          nama_job_order: string
          updated_at: string
        }
        Insert: {
          catatan?: string | null
          created_at?: string
          id?: string
          jenis_kerja_id?: string | null
          kumiai_id?: string | null
          kuota?: number | null
          nama_job_order: string
          updated_at?: string
        }
        Update: {
          catatan?: string | null
          created_at?: string
          id?: string
          jenis_kerja_id?: string | null
          kumiai_id?: string | null
          kuota?: number | null
          nama_job_order?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_job_orders_jenis_kerja"
            columns: ["jenis_kerja_id"]
            isOneToOne: false
            referencedRelation: "jenis_kerja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_job_orders_kumiai"
            columns: ["kumiai_id"]
            isOneToOne: false
            referencedRelation: "kumiai"
            referencedColumns: ["id"]
          },
        ]
      }
      kategori_pemasukan: {
        Row: {
          created_at: string | null
          deskripsi: string | null
          id: string
          is_active: boolean | null
          nama_kategori: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          is_active?: boolean | null
          nama_kategori: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          is_active?: boolean | null
          nama_kategori?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      kategori_pengeluaran: {
        Row: {
          created_at: string | null
          deskripsi: string | null
          id: string
          is_active: boolean | null
          nama_kategori: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          is_active?: boolean | null
          nama_kategori: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          is_active?: boolean | null
          nama_kategori?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      kewajiban_pembayaran: {
        Row: {
          created_at: string | null
          id: string
          item_pembayaran_id: string
          nominal_terbayar: number
          nominal_wajib: number
          sisa_kewajiban: number
          siswa_id: string
          status_lunas: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          item_pembayaran_id: string
          nominal_terbayar?: number
          nominal_wajib?: number
          sisa_kewajiban?: number
          siswa_id: string
          status_lunas?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          item_pembayaran_id?: string
          nominal_terbayar?: number
          nominal_wajib?: number
          sisa_kewajiban?: number
          siswa_id?: string
          status_lunas?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kewajiban_pembayaran_item_pembayaran_id_fkey"
            columns: ["item_pembayaran_id"]
            isOneToOne: false
            referencedRelation: "item_pembayaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kewajiban_pembayaran_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      kumiai: {
        Row: {
          alamat: string | null
          created_at: string | null
          email: string | null
          id: string
          jumlah_perusahaan: number | null
          kode: string
          nama: string
          pic_nama: string | null
          pic_telepon: string | null
          status: string | null
          tanggal_kerjasama: string | null
          telepon: string | null
          updated_at: string | null
        }
        Insert: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          jumlah_perusahaan?: number | null
          kode: string
          nama: string
          pic_nama?: string | null
          pic_telepon?: string | null
          status?: string | null
          tanggal_kerjasama?: string | null
          telepon?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          jumlah_perusahaan?: number | null
          kode?: string
          nama?: string
          pic_nama?: string | null
          pic_telepon?: string | null
          status?: string | null
          tanggal_kerjasama?: string | null
          telepon?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      lpk_mitra: {
        Row: {
          alamat: string | null
          created_at: string | null
          email: string | null
          id: string
          kode: string
          nama_lpk: string
          phone: string | null
          pic_nama: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          kode: string
          nama_lpk: string
          phone?: string | null
          pic_nama?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          kode?: string
          nama_lpk?: string
          phone?: string | null
          pic_nama?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      pemasukan: {
        Row: {
          created_at: string | null
          id: string
          kategori_id: string | null
          keterangan: string | null
          nama_pemasukan: string
          nominal: number
          tanggal_pemasukan: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          kategori_id?: string | null
          keterangan?: string | null
          nama_pemasukan: string
          nominal: number
          tanggal_pemasukan?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          kategori_id?: string | null
          keterangan?: string | null
          nama_pemasukan?: string
          nominal?: number
          tanggal_pemasukan?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pemasukan_kategori_id_fkey"
            columns: ["kategori_id"]
            isOneToOne: false
            referencedRelation: "kategori_pemasukan"
            referencedColumns: ["id"]
          },
        ]
      }
      pembayaran: {
        Row: {
          created_at: string | null
          id: string
          item_pembayaran_id: string | null
          keterangan: string | null
          metode_pembayaran: string | null
          nominal: number
          siswa_id: string
          status: string | null
          tanggal_pembayaran: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          item_pembayaran_id?: string | null
          keterangan?: string | null
          metode_pembayaran?: string | null
          nominal: number
          siswa_id: string
          status?: string | null
          tanggal_pembayaran?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          item_pembayaran_id?: string | null
          keterangan?: string | null
          metode_pembayaran?: string | null
          nominal?: number
          siswa_id?: string
          status?: string | null
          tanggal_pembayaran?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pembayaran_item_pembayaran_id_fkey"
            columns: ["item_pembayaran_id"]
            isOneToOne: false
            referencedRelation: "item_pembayaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pembayaran_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      pengeluaran: {
        Row: {
          created_at: string | null
          id: string
          kategori_id: string | null
          keterangan: string | null
          nama_pengeluaran: string
          nominal: number
          tanggal_pengeluaran: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          kategori_id?: string | null
          keterangan?: string | null
          nama_pengeluaran: string
          nominal: number
          tanggal_pengeluaran?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          kategori_id?: string | null
          keterangan?: string | null
          nama_pengeluaran?: string
          nominal?: number
          tanggal_pengeluaran?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pengeluaran_kategori_id_fkey"
            columns: ["kategori_id"]
            isOneToOne: false
            referencedRelation: "kategori_pengeluaran"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          created_at: string | null
          description: string | null
          display_name: string
          id: string
          is_active: boolean | null
          module: string
          name: string
          updated_at: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          description?: string | null
          display_name: string
          id?: string
          is_active?: boolean | null
          module: string
          name: string
          updated_at?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          description?: string | null
          display_name?: string
          id?: string
          is_active?: boolean | null
          module?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      persetujuan_informasi_pribadi: {
        Row: {
          alamat_sekarang: string | null
          bahasa_ibu: string | null
          bulan: number | null
          created_at: string | null
          hari: number | null
          id: string
          jenis_kelamin: string | null
          kewarganegaraan: string | null
          nama_kanji: string | null
          nama_romawi: string | null
          persetujuan_penggunaan_data: boolean | null
          persetujuan_penyimpanan_data: boolean | null
          persetujuan_transfer_data: boolean | null
          siswa_magang_id: string
          tahun: number | null
          tanggal_lahir: string | null
          updated_at: string | null
        }
        Insert: {
          alamat_sekarang?: string | null
          bahasa_ibu?: string | null
          bulan?: number | null
          created_at?: string | null
          hari?: number | null
          id?: string
          jenis_kelamin?: string | null
          kewarganegaraan?: string | null
          nama_kanji?: string | null
          nama_romawi?: string | null
          persetujuan_penggunaan_data?: boolean | null
          persetujuan_penyimpanan_data?: boolean | null
          persetujuan_transfer_data?: boolean | null
          siswa_magang_id: string
          tahun?: number | null
          tanggal_lahir?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat_sekarang?: string | null
          bahasa_ibu?: string | null
          bulan?: number | null
          created_at?: string | null
          hari?: number | null
          id?: string
          jenis_kelamin?: string | null
          kewarganegaraan?: string | null
          nama_kanji?: string | null
          nama_romawi?: string | null
          persetujuan_penggunaan_data?: boolean | null
          persetujuan_penyimpanan_data?: boolean | null
          persetujuan_transfer_data?: boolean | null
          siswa_magang_id?: string
          tahun?: number | null
          tanggal_lahir?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      perusahaan: {
        Row: {
          alamat: string | null
          bidang_usaha: string | null
          created_at: string | null
          email: string | null
          id: string
          kapasitas: number | null
          kode: string
          kumiai_id: string | null
          nama: string
          status: string | null
          tanggal_kerjasama: string | null
          telepon: string | null
          updated_at: string | null
        }
        Insert: {
          alamat?: string | null
          bidang_usaha?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          kapasitas?: number | null
          kode: string
          kumiai_id?: string | null
          nama: string
          status?: string | null
          tanggal_kerjasama?: string | null
          telepon?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat?: string | null
          bidang_usaha?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          kapasitas?: number | null
          kode?: string
          kumiai_id?: string | null
          nama?: string
          status?: string | null
          tanggal_kerjasama?: string | null
          telepon?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perusahaan_kumiai_id_fkey"
            columns: ["kumiai_id"]
            isOneToOne: false
            referencedRelation: "kumiai"
            referencedColumns: ["id"]
          },
        ]
      }
      posisi_kerja: {
        Row: {
          created_at: string | null
          gaji_harian: number | null
          id: string
          jam_kerja: string | null
          jenis_kerja_id: string | null
          kode: string
          kuota: number | null
          lokasi: string | null
          persyaratan: string | null
          perusahaan_id: string | null
          posisi: string
          status: Database["public"]["Enums"]["status_posisi"] | null
          tanggal_buka: string | null
          tanggal_tutup: string | null
          terisi: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          gaji_harian?: number | null
          id?: string
          jam_kerja?: string | null
          jenis_kerja_id?: string | null
          kode: string
          kuota?: number | null
          lokasi?: string | null
          persyaratan?: string | null
          perusahaan_id?: string | null
          posisi: string
          status?: Database["public"]["Enums"]["status_posisi"] | null
          tanggal_buka?: string | null
          tanggal_tutup?: string | null
          terisi?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          gaji_harian?: number | null
          id?: string
          jam_kerja?: string | null
          jenis_kerja_id?: string | null
          kode?: string
          kuota?: number | null
          lokasi?: string | null
          persyaratan?: string | null
          perusahaan_id?: string | null
          posisi?: string
          status?: Database["public"]["Enums"]["status_posisi"] | null
          tanggal_buka?: string | null
          tanggal_tutup?: string | null
          terisi?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posisi_kerja_jenis_kerja_id_fkey"
            columns: ["jenis_kerja_id"]
            isOneToOne: false
            referencedRelation: "jenis_kerja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posisi_kerja_perusahaan_id_fkey"
            columns: ["perusahaan_id"]
            isOneToOne: false
            referencedRelation: "perusahaan"
            referencedColumns: ["id"]
          },
        ]
      }
      profil_lpk: {
        Row: {
          alamat: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          nama: string
          no_telp: string | null
          pemilik: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          nama: string
          no_telp?: string | null
          pemilik?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          nama?: string
          no_telp?: string | null
          pemilik?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean | null
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      program: {
        Row: {
          biaya: number | null
          created_at: string | null
          deskripsi: string | null
          durasi: number | null
          id: string
          kode: string
          kuota: number | null
          nama: string
          peserta_terdaftar: number | null
          satuan_durasi: string | null
          status: string | null
          tanggal_mulai: string | null
          tanggal_selesai: string | null
          updated_at: string | null
        }
        Insert: {
          biaya?: number | null
          created_at?: string | null
          deskripsi?: string | null
          durasi?: number | null
          id?: string
          kode: string
          kuota?: number | null
          nama: string
          peserta_terdaftar?: number | null
          satuan_durasi?: string | null
          status?: string | null
          tanggal_mulai?: string | null
          tanggal_selesai?: string | null
          updated_at?: string | null
        }
        Update: {
          biaya?: number | null
          created_at?: string | null
          deskripsi?: string | null
          durasi?: number | null
          id?: string
          kode?: string
          kuota?: number | null
          nama?: string
          peserta_terdaftar?: number | null
          satuan_durasi?: string | null
          status?: string | null
          tanggal_mulai?: string | null
          tanggal_selesai?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string | null
          id: string
          permission_id: string
          role_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string | null
          description: string | null
          display_name: string
          id: string
          is_active: boolean | null
          is_system_role: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_name: string
          id?: string
          is_active?: boolean | null
          is_system_role?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_name?: string
          id?: string
          is_active?: boolean | null
          is_system_role?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      siswa: {
        Row: {
          agama: string | null
          alamat: string | null
          bakat_khusus: string | null
          berat_badan: number | null
          buta_warna: boolean | null
          catatan: string | null
          created_at: string | null
          demografi_province_id: string | null
          demografi_regency_id: string | null
          email: string | null
          foto_siswa: string | null
          foto_url: string | null
          golongan_darah: string | null
          hobi: string | null
          id: string
          is_available: boolean | null
          jenis_kelamin: Database["public"]["Enums"]["jenis_kelamin"] | null
          jurusan: string | null
          kekurangan: string | null
          kelebihan: string | null
          lama_belajar: string | null
          lpk_mitra_id: string | null
          mata_kanan: string | null
          mata_kiri: string | null
          merokok_jepang: string | null
          merokok_sekarang: string | null
          minat: string | null
          minum_sake: string | null
          nama: string
          nama_sekolah: string | null
          nik: string
          pengalaman: string | null
          pengalaman_jepang: string | null
          penggunaan_tangan: string | null
          posisi_kerja_id: string | null
          program_id: string | null
          skill_bahasa_jepang: string | null
          status: Database["public"]["Enums"]["status_siswa"] | null
          status_pernikahan: string | null
          tahun_lulus_sekolah: number | null
          tahun_masuk_sekolah: number | null
          tanggal_daftar: string | null
          tanggal_lahir: string | null
          tanggal_masuk_lpk: string | null
          target_gaji: string | null
          target_menabung: string | null
          telepon: string | null
          tempat_lahir: string | null
          tinggi_badan: number | null
          tujuan_jepang: string | null
          ukuran_kepala: number | null
          ukuran_pinggang: number | null
          ukuran_sepatu: number | null
          umur: number | null
          updated_at: string | null
          visi: string | null
          warna_buta: string | null
        }
        Insert: {
          agama?: string | null
          alamat?: string | null
          bakat_khusus?: string | null
          berat_badan?: number | null
          buta_warna?: boolean | null
          catatan?: string | null
          created_at?: string | null
          demografi_province_id?: string | null
          demografi_regency_id?: string | null
          email?: string | null
          foto_siswa?: string | null
          foto_url?: string | null
          golongan_darah?: string | null
          hobi?: string | null
          id?: string
          is_available?: boolean | null
          jenis_kelamin?: Database["public"]["Enums"]["jenis_kelamin"] | null
          jurusan?: string | null
          kekurangan?: string | null
          kelebihan?: string | null
          lama_belajar?: string | null
          lpk_mitra_id?: string | null
          mata_kanan?: string | null
          mata_kiri?: string | null
          merokok_jepang?: string | null
          merokok_sekarang?: string | null
          minat?: string | null
          minum_sake?: string | null
          nama: string
          nama_sekolah?: string | null
          nik: string
          pengalaman?: string | null
          pengalaman_jepang?: string | null
          penggunaan_tangan?: string | null
          posisi_kerja_id?: string | null
          program_id?: string | null
          skill_bahasa_jepang?: string | null
          status?: Database["public"]["Enums"]["status_siswa"] | null
          status_pernikahan?: string | null
          tahun_lulus_sekolah?: number | null
          tahun_masuk_sekolah?: number | null
          tanggal_daftar?: string | null
          tanggal_lahir?: string | null
          tanggal_masuk_lpk?: string | null
          target_gaji?: string | null
          target_menabung?: string | null
          telepon?: string | null
          tempat_lahir?: string | null
          tinggi_badan?: number | null
          tujuan_jepang?: string | null
          ukuran_kepala?: number | null
          ukuran_pinggang?: number | null
          ukuran_sepatu?: number | null
          umur?: number | null
          updated_at?: string | null
          visi?: string | null
          warna_buta?: string | null
        }
        Update: {
          agama?: string | null
          alamat?: string | null
          bakat_khusus?: string | null
          berat_badan?: number | null
          buta_warna?: boolean | null
          catatan?: string | null
          created_at?: string | null
          demografi_province_id?: string | null
          demografi_regency_id?: string | null
          email?: string | null
          foto_siswa?: string | null
          foto_url?: string | null
          golongan_darah?: string | null
          hobi?: string | null
          id?: string
          is_available?: boolean | null
          jenis_kelamin?: Database["public"]["Enums"]["jenis_kelamin"] | null
          jurusan?: string | null
          kekurangan?: string | null
          kelebihan?: string | null
          lama_belajar?: string | null
          lpk_mitra_id?: string | null
          mata_kanan?: string | null
          mata_kiri?: string | null
          merokok_jepang?: string | null
          merokok_sekarang?: string | null
          minat?: string | null
          minum_sake?: string | null
          nama?: string
          nama_sekolah?: string | null
          nik?: string
          pengalaman?: string | null
          pengalaman_jepang?: string | null
          penggunaan_tangan?: string | null
          posisi_kerja_id?: string | null
          program_id?: string | null
          skill_bahasa_jepang?: string | null
          status?: Database["public"]["Enums"]["status_siswa"] | null
          status_pernikahan?: string | null
          tahun_lulus_sekolah?: number | null
          tahun_masuk_sekolah?: number | null
          tanggal_daftar?: string | null
          tanggal_lahir?: string | null
          tanggal_masuk_lpk?: string | null
          target_gaji?: string | null
          target_menabung?: string | null
          telepon?: string | null
          tempat_lahir?: string | null
          tinggi_badan?: number | null
          tujuan_jepang?: string | null
          ukuran_kepala?: number | null
          ukuran_pinggang?: number | null
          ukuran_sepatu?: number | null
          umur?: number | null
          updated_at?: string | null
          visi?: string | null
          warna_buta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "siswa_demografi_province_id_fkey"
            columns: ["demografi_province_id"]
            isOneToOne: false
            referencedRelation: "demografi_provinces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_demografi_regency_id_fkey"
            columns: ["demografi_regency_id"]
            isOneToOne: false
            referencedRelation: "demografi_regencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_lpk_mitra_id_fkey"
            columns: ["lpk_mitra_id"]
            isOneToOne: false
            referencedRelation: "lpk_mitra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_posisi_kerja_id_fkey"
            columns: ["posisi_kerja_id"]
            isOneToOne: false
            referencedRelation: "posisi_kerja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "program"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_attachments: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          kategori: string
          keterangan: string | null
          siswa_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          kategori?: string
          keterangan?: string | null
          siswa_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          kategori?: string
          keterangan?: string | null
          siswa_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      siswa_keluarga_indonesia: {
        Row: {
          created_at: string
          hubungan: Database["public"]["Enums"]["hubungan_keluarga"] | null
          id: string
          nama: string
          pekerjaan: string | null
          siswa_id: string
          umur: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          hubungan?: Database["public"]["Enums"]["hubungan_keluarga"] | null
          id?: string
          nama: string
          pekerjaan?: string | null
          siswa_id: string
          umur?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          hubungan?: Database["public"]["Enums"]["hubungan_keluarga"] | null
          id?: string
          nama?: string
          pekerjaan?: string | null
          siswa_id?: string
          umur?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "siswa_keluarga_indonesia_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_keluarga_jepang: {
        Row: {
          created_at: string
          hubungan: Database["public"]["Enums"]["hubungan_keluarga"] | null
          id: string
          nama: string
          pekerjaan: string | null
          siswa_id: string
          umur: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          hubungan?: Database["public"]["Enums"]["hubungan_keluarga"] | null
          id?: string
          nama: string
          pekerjaan?: string | null
          siswa_id: string
          umur?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          hubungan?: Database["public"]["Enums"]["hubungan_keluarga"] | null
          id?: string
          nama?: string
          pekerjaan?: string | null
          siswa_id?: string
          umur?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "siswa_keluarga_jepang_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_kontak_keluarga: {
        Row: {
          alamat: string | null
          created_at: string
          id: string
          kab_kota: string | null
          kecamatan: string | null
          kelurahan: string | null
          kode_pos: string | null
          nama: string
          no_hp: string | null
          penghasilan_per_bulan: number | null
          provinsi: string | null
          rt_rw: string | null
          siswa_id: string
          updated_at: string
        }
        Insert: {
          alamat?: string | null
          created_at?: string
          id?: string
          kab_kota?: string | null
          kecamatan?: string | null
          kelurahan?: string | null
          kode_pos?: string | null
          nama: string
          no_hp?: string | null
          penghasilan_per_bulan?: number | null
          provinsi?: string | null
          rt_rw?: string | null
          siswa_id: string
          updated_at?: string
        }
        Update: {
          alamat?: string | null
          created_at?: string
          id?: string
          kab_kota?: string | null
          kecamatan?: string | null
          kelurahan?: string | null
          kode_pos?: string | null
          nama?: string
          no_hp?: string | null
          penghasilan_per_bulan?: number | null
          provinsi?: string | null
          rt_rw?: string | null
          siswa_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "siswa_kontak_keluarga_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_magang: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          demografi_province_id: string | null
          demografi_regency_id: string | null
          gaji: number | null
          id: string
          jenis_kerja_id: string | null
          kumiai_id: string | null
          lokasi: string | null
          lpk_mitra_id: string | null
          perusahaan_id: string | null
          posisi_kerja_id: string | null
          program_id: string | null
          siswa_id: string | null
          status_magang: string | null
          tanggal_mulai_kerja: string | null
          tanggal_pulang_kerja: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          demografi_province_id?: string | null
          demografi_regency_id?: string | null
          gaji?: number | null
          id?: string
          jenis_kerja_id?: string | null
          kumiai_id?: string | null
          lokasi?: string | null
          lpk_mitra_id?: string | null
          perusahaan_id?: string | null
          posisi_kerja_id?: string | null
          program_id?: string | null
          siswa_id?: string | null
          status_magang?: string | null
          tanggal_mulai_kerja?: string | null
          tanggal_pulang_kerja?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          demografi_province_id?: string | null
          demografi_regency_id?: string | null
          gaji?: number | null
          id?: string
          jenis_kerja_id?: string | null
          kumiai_id?: string | null
          lokasi?: string | null
          lpk_mitra_id?: string | null
          perusahaan_id?: string | null
          posisi_kerja_id?: string | null
          program_id?: string | null
          siswa_id?: string | null
          status_magang?: string | null
          tanggal_mulai_kerja?: string | null
          tanggal_pulang_kerja?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "siswa_magang_demografi_province_id_fkey"
            columns: ["demografi_province_id"]
            isOneToOne: false
            referencedRelation: "demografi_provinces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_demografi_regency_id_fkey"
            columns: ["demografi_regency_id"]
            isOneToOne: false
            referencedRelation: "demografi_regencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_jenis_kerja_id_fkey"
            columns: ["jenis_kerja_id"]
            isOneToOne: false
            referencedRelation: "jenis_kerja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_kumiai_id_fkey"
            columns: ["kumiai_id"]
            isOneToOne: false
            referencedRelation: "kumiai"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_lpk_mitra_id_fkey"
            columns: ["lpk_mitra_id"]
            isOneToOne: false
            referencedRelation: "lpk_mitra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_perusahaan_id_fkey"
            columns: ["perusahaan_id"]
            isOneToOne: false
            referencedRelation: "perusahaan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_posisi_kerja_id_fkey"
            columns: ["posisi_kerja_id"]
            isOneToOne: false
            referencedRelation: "posisi_kerja"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "program"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "siswa_magang_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_pendidikan: {
        Row: {
          created_at: string
          id: string
          jenjang_pendidikan: string
          jurusan: string | null
          nama_institusi: string
          nilai_akhir: string | null
          sertifikat_url: string | null
          siswa_id: string
          tahun_lulus: number | null
          tahun_masuk: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          jenjang_pendidikan: string
          jurusan?: string | null
          nama_institusi: string
          nilai_akhir?: string | null
          sertifikat_url?: string | null
          siswa_id: string
          tahun_lulus?: number | null
          tahun_masuk?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          jenjang_pendidikan?: string
          jurusan?: string | null
          nama_institusi?: string
          nilai_akhir?: string | null
          sertifikat_url?: string | null
          siswa_id?: string
          tahun_lulus?: number | null
          tahun_masuk?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "siswa_pendidikan_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_pengalaman_kerja: {
        Row: {
          created_at: string
          id: string
          jenis_pekerjaan: string | null
          nama_perusahaan: string
          siswa_id: string
          tahun_keluar: number | null
          tahun_masuk: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          jenis_pekerjaan?: string | null
          nama_perusahaan: string
          siswa_id: string
          tahun_keluar?: number | null
          tahun_masuk?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          jenis_pekerjaan?: string | null
          nama_perusahaan?: string
          siswa_id?: string
          tahun_keluar?: number | null
          tahun_masuk?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "siswa_pengalaman_kerja_siswa_id_fkey"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      surat_pernyataan_pemagang: {
        Row: {
          alamat_sekarang: string | null
          bahasa_ibu: string | null
          bulan: number | null
          created_at: string | null
          hari: number | null
          id: string
          jenis_kelamin: string | null
          kewarganegaraan: string | null
          nama_kanji: string | null
          nama_romawi: string | null
          siswa_magang_id: string
          tahun: number | null
          tanggal_lahir: string | null
          updated_at: string | null
        }
        Insert: {
          alamat_sekarang?: string | null
          bahasa_ibu?: string | null
          bulan?: number | null
          created_at?: string | null
          hari?: number | null
          id?: string
          jenis_kelamin?: string | null
          kewarganegaraan?: string | null
          nama_kanji?: string | null
          nama_romawi?: string | null
          siswa_magang_id: string
          tahun?: number | null
          tanggal_lahir?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat_sekarang?: string | null
          bahasa_ibu?: string | null
          bulan?: number | null
          created_at?: string | null
          hari?: number | null
          id?: string
          jenis_kelamin?: string | null
          kewarganegaraan?: string | null
          nama_kanji?: string | null
          nama_romawi?: string | null
          siswa_magang_id?: string
          tahun?: number | null
          tanggal_lahir?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_role_assignments: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          id: string
          is_active: boolean | null
          role_id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          is_active?: boolean | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          id?: string
          is_active?: boolean | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_role_assignments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workflow_steps: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_required: boolean
          order_index: number
          template_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_required?: boolean
          order_index: number
          template_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_required?: boolean
          order_index?: number
          template_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_steps_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      siswa_magang_data_quality: {
        Row: {
          data_quality_score: number | null
          records_with_kumiai: number | null
          records_with_perusahaan: number | null
          records_with_province: number | null
          records_with_regency: number | null
          records_with_siswa: number | null
          total_records: number | null
        }
        Relationships: []
      }
      workflow_document_progress: {
        Row: {
          completed_steps: number | null
          last_updated: string | null
          progress_percentage: number | null
          siswa_magang_id: string | null
          total_steps: number | null
        }
        Relationships: []
      }
      workflow_document_status_details: {
        Row: {
          approved_at: string | null
          completed_at: string | null
          document_instance_id: string | null
          document_instance_status:
            | Database["public"]["Enums"]["document_instance_status"]
            | null
          file_url: string | null
          is_required: boolean | null
          order_index: number | null
          siswa_magang_id: string | null
          status: Database["public"]["Enums"]["document_workflow_status"] | null
          step_id: string | null
          title: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_workflows_document_instance_id_fkey"
            columns: ["document_instance_id"]
            isOneToOne: false
            referencedRelation: "document_instances"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      calculate_invoice_total: {
        Args: { invoice_uuid: string }
        Returns: number
      }
      create_document_instance_and_link_workflow: {
        Args: {
          _file_url?: string
          _generated_content?: string
          _siswa_magang_id: string
          _status?: string
          _step_id: string
          _template_id: string
        }
        Returns: string
      }
      create_user_with_role: {
        Args: {
          _email: string
          _full_name: string
          _is_active?: boolean
          _phone: string
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      delete_document_instance_and_unlink_workflow: {
        Args: { _document_instance_id: string }
        Returns: {
          file_url: string
          siswa_magang_id: string
          step_id: string
        }[]
      }
      get_demografi_countries: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          is_active: boolean
          kode: string
          nama: string
          nama_lokal: string
          updated_at: string
        }[]
      }
      get_provinces_by_country: {
        Args: { country_code?: string }
        Returns: {
          country_id: string
          id: string
          kode: string
          nama: string
          nama_lokal: string
          sort_order: number
        }[]
      }
      get_regencies_by_province: {
        Args: { province_id_param: string }
        Returns: {
          id: string
          kode: string
          nama: string
          nama_lokal: string
          province_id: string
          sort_order: number
        }[]
      }
      get_siswa_magang_document_data: {
        Args: { _siswa_magang_id: string }
        Returns: Json
      }
      get_siswa_magang_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          aktif: number
          cuti: number
          dipulangkan: number
          selesai: number
          total: number
        }[]
      }
      get_user_permissions: {
        Args: { _user_id: string }
        Returns: {
          action: string
          display_name: string
          module: string
          permission_name: string
        }[]
      }
      get_user_with_roles: {
        Args: { _user_id: string }
        Returns: {
          avatar_url: string
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string
          roles: Json
          updated_at: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      initialize_workflow_for_siswa: {
        Args: { _siswa_id: string }
        Returns: undefined
      }
      update_document_instance_status_and_workflow: {
        Args: {
          _approved_by?: string
          _document_instance_id: string
          _notes?: string
          _status: string
        }
        Returns: {
          approved_at: string
          completed_at: string
          document_instance_id: string
          instance_status: string
          siswa_magang_id: string
          workflow_status: string
          workflow_step_id: string
        }[]
      }
      user_has_permission: {
        Args: { _permission_name: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "rekrutment"
      document_instance_status:
        | "draft"
        | "in_review"
        | "approved"
        | "rejected"
        | "completed"
      document_workflow_status:
        | "pending"
        | "in_progress"
        | "completed"
        | "skipped"
      hubungan_keluarga:
        | "Ayah"
        | "Ibu"
        | "Suami"
        | "Istri"
        | "Anak"
        | "Kakak"
        | "Adik"
        | "Kakek"
        | "Nenek"
        | "Paman"
        | "Bibi"
        | "Sepupu"
        | "Keponakan"
        | "Lainnya"
      invoice_status:
        | "Draft"
        | "Terkirim"
        | "Dibayar Lunas"
        | "Belum Dibayar"
        | "Dibayar Sebagian"
        | "Pending"
      jenis_kelamin: "Laki-laki" | "Perempuan"
      status_posisi: "Buka" | "Penuh" | "Tutup"
      status_siswa: "Aktif" | "Diterima" | "Proses" | "Ditolak"
      tingkat_kesulitan: "Rendah" | "Menengah" | "Tinggi"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user", "rekrutment"],
      document_instance_status: [
        "draft",
        "in_review",
        "approved",
        "rejected",
        "completed",
      ],
      document_workflow_status: [
        "pending",
        "in_progress",
        "completed",
        "skipped",
      ],
      hubungan_keluarga: [
        "Ayah",
        "Ibu",
        "Suami",
        "Istri",
        "Anak",
        "Kakak",
        "Adik",
        "Kakek",
        "Nenek",
        "Paman",
        "Bibi",
        "Sepupu",
        "Keponakan",
        "Lainnya",
      ],
      invoice_status: [
        "Draft",
        "Terkirim",
        "Dibayar Lunas",
        "Belum Dibayar",
        "Dibayar Sebagian",
        "Pending",
      ],
      jenis_kelamin: ["Laki-laki", "Perempuan"],
      status_posisi: ["Buka", "Penuh", "Tutup"],
      status_siswa: ["Aktif", "Diterima", "Proses", "Ditolak"],
      tingkat_kesulitan: ["Rendah", "Menengah", "Tinggi"],
    },
  },
} as const
