const fs = require('fs');

const path = 'app.js';
const content = fs.readFileSync(path, 'utf8');
const lines = content.split(/\r?\n/);

// Find the start and end of generatePdfFromData
let startIdx = -1;
let endIdx = -1;
for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('generatePdfFromData(data) {')) {
        startIdx = i;
    }
    if (startIdx !== -1 && i > startIdx && lines[i] === '  },' && lines[i+2] && lines[i+2].includes('loadLocalReports() {')) {
        endIdx = i;
        break;
    }
}

if (startIdx !== -1 && endIdx !== -1) {
    const before = lines.slice(0, startIdx).join('\n');
    const after = lines.slice(endIdx + 1).join('\n');
    
    const newFunc = `  generatePdfFromData(data) {
     try {
         const container = document.getElementById('pdf-container');
         if(!container) {
            alert("Hata: pdf-container div'i bulunamadı.");
            return;
         }
         container.style.display = 'block';
         
         const damages = [];
         if(data.hasHighwayDamage && data.damageData) {
            const d = data.damageData;
            damages.push(
               { label: "Otokorkuluk H2-W4 (Avrupa)", val: d.H2W4_Avr, unit: "Adet" },
               { label: "Otokorkuluk H2-W4 (Anadolu)", val: d.H2W4_Ana, unit: "Adet" },
               { label: "Otokorkuluk H1-W4", val: d.H1W4, unit: "Adet" },
               { label: "Otokorkuluk H4b-W4 Köprü", val: d.H4bW4_Kopru, unit: "Adet" },
               { label: "Otokorkuluk H4b-W5", val: d.H4bW5, unit: "Adet" },
               { label: "Otokorkuluk H2-W4 Köprü", val: d.H2W4_Kopru, unit: "Adet" },
               { label: "Telçit Hasarı", val: d.Telcit, unit: "m/m²" },
               { label: "Hasarlı Dikme", val: d.Dikme, unit: "Adet" },
               { label: "Bilgi Levhası", val: d.BilgiLevha, unit: "m²" },
               { label: "Standart Levha", val: d.StdLevha, unit: "Adet" },
               { label: "Konstrüksiyon", val: d.Konstruksiyon, unit: "Adet" },
               { label: "İkaz Römorku", val: d.IkazRomorku, unit: "" },
               { label: "Trafik İşaretleri Açıklama", val: d.TrafikIsaretAciklama, unit: "" },
               { label: "Aşınma Tabakası", val: d.Asinma, unit: "m²" },
               { label: "Binder Tabakası", val: d.Binder, unit: "m²" },
               { label: "Yol Çizgisi", val: d.YolCizgi, unit: "m²" },
               { label: "Ofset Taraması", val: d.OfsetTaramasi, unit: "m²" },
               { label: "Standart Ok", val: d.StdOk, unit: "Adet" },
               { label: "Standart Çift Ok", val: d.StdCiftOk, unit: "Adet" },
               { label: "Acil Durum Telefonu", val: d.Telefon, unit: "Adet" },
               { label: "Acil Geçiş Kapısı", val: d.GecisKapi, unit: "Adet" },
               { label: "Beton Kanal Kapağı", val: d.KanalKapak, unit: "Adet" },
               { label: "Yangın Dolabı", val: d.YanginDolap, unit: "Adet" },
               { label: "Yol Butonu", val: d.YolButonu, unit: "Adet" },
               { label: "Tünel Hasar Açıklaması", val: d.TunelAciklama, unit: "" },
               { label: "Düşüm Oluğu", val: d.DusumOlugu, unit: "" },
               { label: "Hendek", val: d.Hendek, unit: "" },
               { label: "İstinat/İksa Duvarı", val: d.Istinat, unit: "" },
               { label: "Baca Menhol", val: d.Menhol, unit: "" },
               { label: "Tretuvar", val: d.Tretuvar, unit: "" },
               { label: "Genleşme Derzi", val: d.Derz, unit: "" },
               { label: "Çim Alan (Hydroseeding)", val: d.Cim, unit: "m²" },
               { label: "Şev Düzenleme", val: d.Sev, unit: "m²" },
               { label: "Ağaç Hasarı", val: d.Agac, unit: "Adet" },
               { label: "Bitki Hasarı", val: d.Bitki, unit: "Adet" },
               { label: "Peyzaj Hasar Açıklaması", val: d.PeyzajAciklama, unit: "" }
            );
         }
         const filledDamages = damages.filter(x => x.val && String(x.val).trim() !== "" && x.val !== "0");

         let vehiclesHtml = '';
         if(data.involvedVehicles) {
            data.involvedVehicles.forEach((v, i) => {
               const fStr = v.isForeign ? \` <span style="color:#e74c3c;">(Yabancı Plaka: \${v.country})</span>\` : '';
               vehiclesHtml += \`
                 <div style="background: #f9f9f9; border-left: 4px solid #f07b00; padding: 10px; margin-bottom: 10px;">
                    <strong>Araç \${i+1}:</strong> \${v.plate} \${fStr} <br>
                    <strong>Marka/Cins:</strong> \${v.brand} / \${v.type} <br>
                    <strong>Kullanım Amacı:</strong> \${v.purpose} <br>
                    \${v.trailerPlate ? \`<strong>Römork Plakası:</strong> \${v.trailerPlate}\` : ''}
                 </div>
               \`;
            });
         }

         let html = \`
            <div id="pdf-content-wrapper" style="width: 210mm; min-height: 297mm; padding: 20mm; background: white; font-family: 'Helvetica', 'Arial', sans-serif; color: #333; position: relative; box-sizing: border-box;">
               <!-- Watermark -->
               <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; color: rgba(200,200,200,0.15); font-weight: bold; white-space: nowrap; pointer-events: none; z-index: 1;">
                  KUZEY MARMARA OTOYOLU
               </div>
               
               <div style="position: relative; z-index: 2;">
                   <!-- Header -->
                   <div style="border-bottom: 3px solid #0a3360; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end;">
                      <div>
                         <h1 style="color: #0a3360; font-size: 24px; margin: 0;">KUZEY MARMARA OTOYOLU</h1>
                         <h2 style="color: #666; font-size: 16px; margin: 5px 0 0 0;">Trafik Devriye Olay/Kaza Tespit Tutanağı</h2>
                      </div>
                      <div style="text-align: right; font-size: 12px; color: #555;">
                         <strong>Rapor No:</strong> \${data.id}<br>
                         <strong>Olay Zamanı:</strong> \${data.date}<br>
                         <strong>Düzenleme Zamanı:</strong> \${data.reportCreationTime || data.date}
                      </div>
                   </div>

                   <!-- Section: Lokasyon -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Lokasyon ve Ortam Bilgileri</h3>
                   <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; width: 25%;"><strong>Yol Bölümü:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd; width: 25%;">\${data.roadSectionName || '-'}</td>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; width: 25%;"><strong>Taşıma Yolu (Yön):</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd; width: 25%;">\${data.direction || '-'}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>Otoyol Proje Km:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">\${data.incidentKm || '-'}</td>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>K.K. No:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">\${data.kkNo || '-'}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>Hava Durumu:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">\${data.weatherCondition || '-'}</td>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>Yol Durumu:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">\${data.roadCondition || '-'}</td>
                     </tr>
                   </table>

                   <!-- Section: Araçlar -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Kazaya Karışan Araçlar</h3>
                   <div style="font-size: 12px; margin-bottom: 20px;">
                      \${vehiclesHtml || '<p>Araç bilgisi girilmedi.</p>'}
                   </div>

                   <!-- Section: Genel Tarif -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Olayın Genel Tarifi</h3>
                   <div style="font-size: 12px; border: 1px solid #ddd; padding: 10px; margin-bottom: 20px; min-height: 80px; background: #fafafa; white-space: pre-wrap;">\${data.statement || '-'}</div>

                   <!-- Section: Hasar -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Otoyol Altyapı Hasar Özeti</h3>
                   <div style="font-size: 12px; margin-bottom: 20px;">
                      \${filledDamages.length > 0 ? 
                        \`<ul style="columns: 2; margin:0; padding-left: 20px;">
                            \${filledDamages.map(d => \`<li style="margin-bottom:4px;"><strong>\${d.label}:</strong> \${d.val} \${d.unit}</li>\`).join('')}
                         </ul>\` 
                        : '<p>Otoyol altyapı hasarı kaydı bulunmamaktadır.</p>'
                      }
                   </div>
                   
                   <!-- Section: Kroki -->
                   \${data.sketchDataUrl ? \`
                     <div class="html2pdf__page-break"></div>
                     <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Olay Yeri Krokisi</h3>
                     <div style="border: 2px solid #ddd; padding: 5px; margin-bottom: 20px; text-align:center;">
                        <img src="\${data.sketchDataUrl}" style="max-width: 100%; height: auto; max-height: 350px;" />
                     </div>
                   \` : ''}

                   <!-- Section: Müdahale Eden Ekipler -->
                   \${data.teamsArray && data.teamsArray.length > 0 ? \`
                     <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px; page-break-before: auto;">Müdahale Eden Ekipler</h3>
                     <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
                       <tr style="background: #f5f5f5;">
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">Ekip Adı</th>
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">161/Devriye</th>
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">Çağrı/Varış</th>
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">Plaka</th>
                       </tr>
                       \${data.teamsArray.map(t => \`
                          <tr>
                             <td style="padding: 6px; border: 1px solid #ddd;">\${t.name}</td>
                             <td style="padding: 6px; border: 1px solid #ddd;">\${t.checked ? 'Evet' : 'Hayır'}</td>
                             <td style="padding: 6px; border: 1px solid #ddd;">\${t.callTime || '-'} / \${t.arriveTime || '-'}</td>
                             <td style="padding: 6px; border: 1px solid #ddd;">\${t.plate || '-'}</td>
                          </tr>
                       \`).join('')}
                     </table>
                   \` : ''}

                   <!-- İmzalar -->
                   <div style="margin-top: 50px; display: flex; justify-content: space-between; page-break-inside: avoid;">
                      <div style="width: 45%; text-align: center; border: 1px solid #ddd; padding: 15px; background: #fafafa;">
                         <h4 style="margin: 0 0 10px 0; color: #0a3360; font-size: 12px;">Raporu Düzenleyen Görevli</h4>
                         <p style="margin: 0 0 10px 0; font-size: 12px;">\${data.staffName || 'İsim Girilmedi'}</p>
                         \${data.staffSig ? \`<img src="\${data.staffSig}" style="height: 50px; max-width: 100%;" />\` : '<div style="height:50px;"></div>'}
                      </div>
                      <div style="width: 45%; text-align: center; border: 1px solid #ddd; padding: 15px; background: #fafafa;">
                         <h4 style="margin: 0 0 10px 0; color: #0a3360; font-size: 12px;">Kazaya Karışan Kişi</h4>
                         <p style="margin: 0 0 10px 0; font-size: 12px;">\${data.involvedName || 'İsim Girilmedi'}</p>
                         \${data.involvedSig ? \`<img src="\${data.involvedSig}" style="height: 50px; max-width: 100%;" />\` : '<div style="height:50px;"></div>'}
                      </div>
                   </div>
                   
                   <div style="text-align: center; margin-top: 30px; font-size: 10px; color: #888;">
                      Kuzey Marmara Otoyolu Trafik Yönetim Sistemi tarafından elektronik olarak üretilmiştir.
                   </div>
               </div>
            </div>
         \`;

         container.innerHTML = html;

         const opt = {
            margin:       0,
            filename:     \`\${data.id}.pdf\`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
         };

         html2pdf().set(opt).from(container.firstElementChild).save().then(() => {
            container.style.display = 'none';
            container.innerHTML = '';
            setTimeout(() => alert('📱 PDF Başarıyla Oluşturuldu.'), 500);
         });

     } catch(e) {
        console.error(e);
        alert('PDF oluşturulurken hata. (html2pdf yüklü değilse internet bağlantısını kontrol edin)');
     }
  },`;

    const finalContent = before + '\n' + newFunc + '\n' + after;
    fs.writeFileSync(path, finalContent, 'utf8');
    console.log('Successfully updated app.js');
} else {
    console.error('Could not find the function boundaries.');
}
