import { Siswa } from '@/hooks/useSiswa';

export class PrintCvService {
  private static formatDate(dateString: string | null): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short', 
      year: 'numeric'
    });
  }

  private static formatDateJapanese(dateString: string | null): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
  }

  private static createPrintStyles(): string {
    return `
      <style>
        @page { 
          margin: 10mm; 
          size: A4; 
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        body { 
          font-family: 'Arial', 'MS Gothic', sans-serif; 
          font-size: 11px;
          line-height: 1.3;
          color: #000;
          background: white;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cv-container {
          max-width: 190mm;
          margin: 0 auto;
          background: white;
          padding: 5mm;
        }
        .cv-header {
          text-align: center;
          margin-bottom: 15px;
          border-bottom: 2px solid #000;
          padding-bottom: 10px;
        }
        .cv-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 3px;
        }
        .cv-subtitle {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 8px;
        }
        .nik-info {
          font-size: 12px;
          font-weight: bold;
        }
        .main-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #000;
          margin-bottom: 10px;
        }
        .main-table td, .main-table th {
          border: 1px solid #000;
          padding: 4px 6px;
          vertical-align: top;
        }
        .photo-section {
          width: 25%;
          text-align: center;
          padding: 8px;
        }
        .photo-placeholder {
          width: 80px;
          height: 100px;
          border: 1px solid #ccc;
          background: #f5f5f5;
          margin: 0 auto 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: bold;
          color: #666;
        }
        .photo-placeholder img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .photo-caption {
          font-size: 9px;
          color: #2563eb;
          font-weight: bold;
        }
        .info-section {
          width: 75%;
        }
        .info-row {
          display: table;
          width: 100%;
          border-bottom: 1px solid #000;
        }
        .info-row:last-child {
          border-bottom: none;
        }
        .info-left, .info-right {
          display: table-cell;
          width: 50%;
          padding: 4px 6px;
          vertical-align: top;
          border-right: 1px solid #000;
        }
        .info-right {
          border-right: none;
        }
        .field-row {
          display: flex;
          margin-bottom: 2px;
        }
        .field-label {
          width: 45%;
          font-weight: bold;
          font-size: 10px;
        }
        .field-value {
          width: 55%;
          font-size: 10px;
        }
        .japanese-text {
          color: #2563eb;
          font-size: 9px;
          font-style: italic;
        }
        .section-header {
          background: #f8f9fa;
          font-weight: bold;
          text-align: center;
          padding: 6px;
        }
        .full-width-row td {
          padding: 6px;
        }
        .two-column {
          display: flex;
        }
        .two-column > div {
          flex: 1;
        }
        .two-column > div:first-child {
          border-right: 1px solid #000;
          padding-right: 6px;
          margin-right: 6px;
        }
        .checkbox-group {
          display: flex;
          gap: 15px;
          align-items: center;
        }
        .checkbox-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .checkbox {
          width: 12px;
          height: 12px;
          border: 1px solid #000;
          display: inline-block;
          text-align: center;
          line-height: 10px;
        }
        .checkbox.checked::before {
          content: '✓';
          font-size: 10px;
        }
        .education-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #000;
          margin-top: 10px;
        }
        .education-table th, .education-table td {
          border: 1px solid #000;
          padding: 4px;
          text-align: center;
          font-size: 10px;
        }
        .education-table th {
          background: #f8f9fa;
          font-weight: bold;
        }
        .no-print { display: none !important; }
        
        @media print {
          .no-print { display: none !important; }
          body { -webkit-print-color-adjust: exact; }
        }
      </style>
    `;
  }

  private static createCvHtml(siswa: Siswa): string {
    return `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>CV - ${siswa.nama}</title>
        ${this.createPrintStyles()}
      </head>
      <body>
        <div class="cv-container">
          <!-- Header -->
          <div class="cv-header">
            <div class="cv-title">履歴書</div>
            <div class="cv-subtitle">BIODATA - CV</div>
            <div class="nik-info">NIK: ${siswa.nik}</div>
          </div>

          <!-- Main Information Table -->
          <table class="main-table">
            <tr>
              <!-- Photo Section -->
              <td rowspan="4" class="photo-section">
                <div class="photo-placeholder">
                  ${siswa.foto_siswa || siswa.foto_url ? 
                    `<img src="${siswa.foto_siswa || siswa.foto_url}" alt="Foto ${siswa.nama}" 
                         onerror="this.style.display='none'; this.parentNode.innerHTML='${siswa.nama?.charAt(0) || 'S'}';" />` :
                    `<span>${siswa.nama?.charAt(0) || 'S'}</span>`
                  }
                </div>
                <div class="photo-caption">(SUDAH BERANGKAT)<br>${siswa.nama?.toUpperCase()}</div>
              </td>
              
              <!-- Personal Information -->
              <td class="info-section">
                <div class="two-column">
                  <div>
                    <div class="field-row">
                      <div class="field-label">
                        Nama<br>
                        <span class="japanese-text">氏名</span>
                      </div>
                      <div class="field-value">
                        : ${siswa.nama || '-'}<br>
                        <span class="japanese-text">アハマッド　ファウザン</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div class="field-row">
                      <div class="field-label">
                        Umur<br>
                        <span class="japanese-text">年齢</span>
                      </div>
                      <div class="field-value">
                        : ${siswa.umur || '-'} Tahun<br>
                        <span class="japanese-text">${siswa.umur || '-'} 歳</span>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            
            <tr>
              <td class="info-section">
                <div class="two-column">
                  <div>
                    <div class="field-row">
                      <div class="field-label">
                        Tanggal Lahir<br>
                        <span class="japanese-text">生年月日</span>
                      </div>
                      <div class="field-value">
                        : ${this.formatDateJapanese(siswa.tanggal_lahir)}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div class="field-row">
                      <div class="field-label">
                        Status Pernikahan<br>
                        <span class="japanese-text">配偶者</span>
                      </div>
                      <div class="field-value">
                        : ${siswa.status_pernikahan === 'Belum Menikah' ? '未婚' : siswa.status_pernikahan || '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            
            <tr>
              <td class="info-section">
                <div class="two-column">
                  <div>
                    <div class="field-row">
                      <div class="field-label">
                        Jenis Kelamin<br>
                        <span class="japanese-text">性別</span>
                      </div>
                      <div class="field-value">
                        : ${siswa.jenis_kelamin === 'Laki-laki' ? '男性' : siswa.jenis_kelamin === 'Perempuan' ? '女性' : '-'}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div class="field-row">
                      <div class="field-label">
                        No Telp<br>
                        <span class="japanese-text">電話番号</span>
                      </div>
                      <div class="field-value">
                        : ${siswa.telepon || '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            
            <tr>
              <td class="info-section">
                <div class="field-row">
                  <div class="field-label">
                    Tempat Lahir<br>
                    <span class="japanese-text">出生地</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.tempat_lahir || '-'}
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Address and Religion -->
          <table class="main-table">
            <tr>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">
                    Alamat Rumah<br>
                    <span class="japanese-text">本国の住所地</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.alamat || '-'}
                  </div>
                </div>
              </td>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">
                    Agama<br>
                    <span class="japanese-text">宗教</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.agama || '-'}
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Physical Information -->
          <table class="main-table">
            <tr>
              <td style="width: 33.33%;">
                <div class="field-row">
                  <div class="field-label">
                    Tinggi Badan<br>
                    <span class="japanese-text">身長</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.tinggi_badan || '-'} Cm
                  </div>
                </div>
              </td>
              <td style="width: 33.33%;">
                <div class="field-row">
                  <div class="field-label">
                    Berat Badan<br>
                    <span class="japanese-text">体重</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.berat_badan || '-'} Kg
                  </div>
                </div>
              </td>
              <td style="width: 33.33%;">
                <div class="field-row">
                  <div class="field-label">
                    Golongan Darah<br>
                    <span class="japanese-text">血液型</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.golongan_darah || '-'}
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Physical Measurements -->
          <table class="main-table">
            <tr>
              <td style="width: 33.33%;">
                <div class="field-row">
                  <div class="field-label">
                    Ukuran Sepatu<br>
                    <span class="japanese-text">靴サイズ</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.ukuran_sepatu || '-'} Cm
                  </div>
                </div>
              </td>
              <td style="width: 33.33%;">
                <div class="field-row">
                  <div class="field-label">
                    Ukuran Pinggang<br>
                    <span class="japanese-text">ウエスト</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.ukuran_pinggang || '-'} Cm
                  </div>
                </div>
              </td>
              <td style="width: 33.33%;">
                <div class="field-row">
                  <div class="field-label">
                    Ukuran Kepala<br>
                    <span class="japanese-text">頭のサイズ</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.ukuran_kepala || '-'} Cm
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Habits -->
          <table class="main-table">
            <tr>
              <td style="width: 50%;">
                <div class="field-label" style="margin-bottom: 6px;">
                  Merokok<br>
                  <span class="japanese-text">タバコ</span>
                </div>
                <div class="field-row">
                  <div class="field-label">Saat Ini:</div>
                  <div class="field-value">${siswa.merokok_sekarang || '-'}</div>
                </div>
                <div class="field-row">
                  <div class="field-label">Di Jepang:</div>
                  <div class="field-value">${siswa.merokok_jepang || '-'}</div>
                </div>
              </td>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">
                    Minum Sake<br>
                    <span class="japanese-text">飲酒</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.minum_sake || '-'}
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Vision and Handedness -->
          <table class="main-table">
            <tr>
              <td style="width: 50%;">
                <div class="field-label" style="margin-bottom: 6px;">
                  Vision<br>
                  <span class="japanese-text">視力</span>
                </div>
                <div class="field-row">
                  <div class="field-label">右 Kanan:</div>
                  <div class="field-value">${siswa.mata_kanan || '-'}</div>
                </div>
                <div class="field-row">
                  <div class="field-label">左 Kiri:</div>
                  <div class="field-value">${siswa.mata_kiri || '-'}</div>
                </div>
              </td>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">
                    Penggunaan Tangan<br>
                    <span class="japanese-text">利き手</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.penggunaan_tangan || '-'}
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Hobbies and Skills -->
          <table class="main-table">
            <tr>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">
                    Hobi<br>
                    <span class="japanese-text">趣味</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.hobi || '-'}
                  </div>
                </div>
              </td>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">
                    Bakat Khusus<br>
                    <span class="japanese-text">特技</span>
                  </div>
                  <div class="field-value">
                    : ${siswa.bakat_khusus || '-'}
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Color Blindness -->
          <table class="main-table">
            <tr>
              <td class="full-width-row">
                <div style="display: flex; align-items: center; gap: 20px;">
                  <div class="field-label" style="width: auto;">
                    Buta Warna<br>
                    <span class="japanese-text">色覚障害</span>
                  </div>
                  <div class="checkbox-group">
                    <div class="checkbox-item">
                      <span class="checkbox ${siswa.buta_warna === true ? 'checked' : ''}"></span>
                      <span>有色</span>
                    </div>
                    <div class="checkbox-item">
                      <span class="checkbox ${siswa.buta_warna === false ? 'checked' : ''}"></span>
                      <span>無</span>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Strengths and Weaknesses -->
          <table class="main-table">
            <tr>
              <td class="section-header">
                Kelebihan & Kekurangan 自己の長所と短所
              </td>
            </tr>
            <tr>
              <td class="full-width-row">
                <div class="field-row" style="margin-bottom: 8px;">
                  <div class="field-label japanese-text">長所 Kelebihan:</div>
                  <div class="field-value">: ${siswa.kelebihan || '-'}</div>
                </div>
                <div class="field-row">
                  <div class="field-label japanese-text">短所 Kekurangan:</div>
                  <div class="field-value">: ${siswa.kekurangan || '-'}</div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Experience and Interests -->
          <table class="main-table">
            <tr>
              <td class="section-header">
                Pengalaman & Minat 経験と興味
              </td>
            </tr>
            <tr>
              <td class="full-width-row">
                <div class="field-row" style="margin-bottom: 8px;">
                  <div class="field-label japanese-text">経験 Pengalaman:</div>
                  <div class="field-value">: ${siswa.pengalaman || '-'}</div>
                </div>
                <div class="field-row">
                  <div class="field-label japanese-text">興味 Minat:</div>
                  <div class="field-value">: ${siswa.minat || '-'}</div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Goals and Savings -->
          <table class="main-table">
            <tr>
              <td class="section-header">
                Tujuan ke Jepang<br>
                <span class="japanese-text">日本へ行く目的</span>
              </td>
            </tr>
            <tr>
              <td class="full-width-row">
                : ${siswa.tujuan_jepang || '-'}
              </td>
            </tr>
          </table>

          <table class="main-table">
            <tr>
              <td class="section-header">
                Target Menabung<br>
                <span class="japanese-text">日本で3年間貯金目標</span>
              </td>
            </tr>
            <tr>
              <td class="full-width-row">
                : ${siswa.target_menabung || '-'}
              </td>
            </tr>
          </table>

          <!-- LPK Information -->
          <table class="main-table">
            <tr>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">Tgl Masuk LPK</div>
                  <div class="field-value">: ${this.formatDate(siswa.tanggal_masuk_lpk)}</div>
                </div>
              </td>
              <td style="width: 50%;">
                <div class="field-row">
                  <div class="field-label">Lama Belajar</div>
                  <div class="field-value">: ${siswa.lama_belajar || '-'}</div>
                </div>
              </td>
            </tr>
          </table>

          <!-- Notes -->
          <table class="main-table">
            <tr>
              <td class="section-header">Catatan</td>
            </tr>
            <tr>
              <td class="full-width-row">
                ${siswa.catatan || '-'}
              </td>
            </tr>
          </table>
        </div>
      </body>
      </html>
    `;
  }

  static generateAndPrintCV(siswa: Siswa): void {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    
    if (!printWindow) {
      throw new Error('Popup blocker menghalangi pencetakan');
    }

    const htmlContent = this.createCvHtml(siswa);
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load before printing
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      }, 500);
    };
  }
}