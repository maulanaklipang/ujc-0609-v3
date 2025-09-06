import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CVFormData } from '@/types/cvRiwayatHidup';

export class CVPdfService {
  static async generateCVPdf(cvData: CVFormData, siswaName: string): Promise<void> {
    try {
      console.log('Starting CV PDF generation for:', siswaName);
      
      // Create a temporary div for PDF content
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '0';
      tempDiv.style.width = '800px';
      tempDiv.style.backgroundColor = 'white';
      tempDiv.style.padding = '20px';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      
      // Create the CV HTML content
      tempDiv.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 12px; color: #666; margin-bottom: 10px;">
            参考様式第1〜3号 （規則第8条第4号関係）　　　　　　　　　　　　　　（日本工業規格A列4）
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 10px;">
            Rujukan Formulir nomor 1-3 (Berhubungan dengan Peraturan pasal 8 nomor 4)　（Standar Industri Jepang ukuran A4）
          </div>
          <div style="font-size: 18px; font-weight: bold; margin-bottom: 10px;">
            技　　能　　実　　習　　生　　の　　履　　歴　　書
          </div>
          <div style="font-size: 16px; font-weight: bold; margin-bottom: 20px;">
            Riwayat Hidup Peserta Pemagangan Teknis
          </div>
          <div style="text-align: right; font-size: 12px;">
            ${cvData.cv_riwayat_hidup.tahun || new Date().getFullYear()} 年 
            ${cvData.cv_riwayat_hidup.bulan || new Date().getMonth() + 1} 月 
            ${cvData.cv_riwayat_hidup.hari || new Date().getDate()} 日 作成
          </div>
        </div>
        
        <!-- Personal Information Table -->
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 20px;">
          <tbody>
            <tr>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5; width: 20%;">
                ①氏名<br>Nama lengkap
              </td>
              <td style="border: 1px solid #000; padding: 8px; width: 30%;">
                ローマ字 (Huruf Romawi)<br>
                <strong>${cvData.cv_riwayat_hidup.nama_romawi || ''}</strong><br><br>
                漢字 (Kanji)<br>
                <strong>${cvData.cv_riwayat_hidup.nama_kanji || ''}</strong>
              </td>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5; width: 20%;">
                ②性別<br>Jenis Kelamin
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_riwayat_hidup.jenis_kelamin || ''}
              </td>
            </tr>
            <tr>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                ③生年月日<br>Tanggal lahir
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_riwayat_hidup.tanggal_lahir || ''}
              </td>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                ④国籍<br>Kewarganegaraan
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_riwayat_hidup.kewarganegaraan || 'インドネシア'}
              </td>
            </tr>
            <tr>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                ⑤母国語<br>Bahasa Ibu
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_riwayat_hidup.bahasa_ibu || 'Bahasa Indonesia'}
              </td>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                ⑥現住所<br>Alamat sekarang
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_riwayat_hidup.alamat_sekarang || ''}
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Education Section -->
        <div style="margin-bottom: 20px;">
          <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">⑦学歴 (Pendidikan)</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #f5f5f5;">
                <th style="border: 1px solid #000; padding: 6px;">期間 (Jangka waktu)</th>
                <th style="border: 1px solid #000; padding: 6px;">学校名 (Nama Sekolah)</th>
                <th style="border: 1px solid #000; padding: 6px;">Tingkat</th>
              </tr>
            </thead>
            <tbody>
              ${cvData.cv_pendidikan.map(pendidikan => `
                <tr>
                  <td style="border: 1px solid #000; padding: 6px;">
                    ${pendidikan.jangka_waktu_dari || ''} - ${pendidikan.jangka_waktu_sampai || ''}
                  </td>
                  <td style="border: 1px solid #000; padding: 6px;">${pendidikan.nama_sekolah || ''}</td>
                  <td style="border: 1px solid #000; padding: 6px;">${pendidikan.tingkat_sekolah || ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Work Experience Section -->
        <div style="margin-bottom: 20px;">
          <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">⑧職歴 (Pengalaman Kerja)</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #f5f5f5;">
                <th style="border: 1px solid #000; padding: 6px;">期間 (Jangka waktu)</th>
                <th style="border: 1px solid #000; padding: 6px;">会社名 (Nama Perusahaan)</th>
                <th style="border: 1px solid #000; padding: 6px;">職種 (Jenis Pekerjaan)</th>
              </tr>
            </thead>
            <tbody>
              ${cvData.cv_pengalaman_kerja.map(pengalaman => `
                <tr>
                  <td style="border: 1px solid #000; padding: 6px;">
                    ${pengalaman.jangka_waktu_dari || ''} - ${pengalaman.jangka_waktu_sampai || ''}
                  </td>
                  <td style="border: 1px solid #000; padding: 6px;">${pengalaman.nama_perusahaan || ''}</td>
                  <td style="border: 1px solid #000; padding: 6px;">${pengalaman.jenis_pekerjaan || ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Skills Section -->
        <div style="margin-bottom: 20px;">
          <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">⑨技能・将来計画 (Keterampilan & Rencana Masa Depan)</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background-color: #f5f5f5;">
                <th style="border: 1px solid #000; padding: 6px;">職種 (Jenis Pekerjaan)</th>
                <th style="border: 1px solid #000; padding: 6px;">経験年数 (Pengalaman)</th>
                <th style="border: 1px solid #000; padding: 6px;">作業種類 (Jenis Kerja)</th>
                <th style="border: 1px solid #000; padding: 6px;">目標年数 (Target)</th>
              </tr>
            </thead>
            <tbody>
              ${cvData.cv_keterampilan.map(keterampilan => `
                <tr>
                  <td style="border: 1px solid #000; padding: 6px;">${keterampilan.jenis_pekerjaan || ''}</td>
                  <td style="border: 1px solid #000; padding: 6px;">${keterampilan.pengalaman_tahun || 0} 年</td>
                  <td style="border: 1px solid #000; padding: 6px;">${keterampilan.jenis_kerja || ''}</td>
                  <td style="border: 1px solid #000; padding: 6px;">${keterampilan.target_tahun || 0} 年</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Japan Experience Section -->
        <div style="margin-bottom: 20px;">
          <h3 style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">⑩日本での経験 (Pengalaman di Jepang)</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                日本に行ったことがある<br>Pernah ke Jepang
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_pengalaman_jepang.pernah_ke_jepang ? 'はい (Ya)' : 'いいえ (Tidak)'}
              </td>
            </tr>
            ${cvData.cv_pengalaman_jepang.pernah_ke_jepang ? `
            <tr>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                滞在期間<br>Masa tinggal
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${cvData.cv_pengalaman_jepang.masa_pulang_dari || ''} - ${cvData.cv_pengalaman_jepang.masa_pulang_sampai || ''}
              </td>
            </tr>
            <tr>
              <td style="border: 1px solid #000; padding: 8px; background-color: #f5f5f5;">
                技能実習の分類<br>Klasifikasi Teknis
              </td>
              <td style="border: 1px solid #000; padding: 8px;">
                ${[
                  cvData.cv_pengalaman_jepang.tipe_perusahaan_a ? '第1号企業単独型' : '',
                  cvData.cv_pengalaman_jepang.tipe_perusahaan_b ? '第2号企業単独型' : '',
                  cvData.cv_pengalaman_jepang.tipe_perusahaan_c ? '第3号企業単独型' : '',
                  cvData.cv_pengalaman_jepang.tipe_lembaga_d ? '第1号団体管理型' : '',
                  cvData.cv_pengalaman_jepang.tipe_lembaga_e ? '第2号団体管理型' : '',
                  cvData.cv_pengalaman_jepang.tipe_lembaga_f ? '第3号団体管理型' : ''
                ].filter(Boolean).join(', ') || '未選択'}
              </td>
            </tr>
            ` : ''}
          </table>
        </div>

        <div style="text-align: center; margin-top: 40px; font-size: 10px; color: #666;">
          作成日: ${new Date().toLocaleDateString('ja-JP', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric'
          })}
        </div>
      `;
      
      document.body.appendChild(tempDiv);
      
      // Generate PDF using html2canvas and jsPDF
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });
      
      document.body.removeChild(tempDiv);
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      const fileName = `CV_${siswaName.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().getTime()}.pdf`;
      pdf.save(fileName);
      
      console.log('CV PDF generated successfully:', fileName);
      
    } catch (error) {
      console.error('Error generating CV PDF:', error);
      throw new Error('Gagal membuat PDF CV. Silakan coba lagi.');
    }
  }
}