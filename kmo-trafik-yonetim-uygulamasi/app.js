const app = {
  currentScreen: 'splashScreen',
  currentStep: 1,
  totalSteps: 8,
  reportData: {},
  isDrawing: false,
  canvasCtx: null,
  staffSignatureCtx: null,
  involvedSignatureCtx: null,
  isDrawingStaff: false,
  isDrawingInvolved: false,
  hasHighwayDamage: false,
  usedVehiclesCount: 0,
  personnelCount: 0,
  dikmeCount: 0,
  defaultPersonnel: [
    { sicil: "1142", name: "Ahmet Fügar BAĞRIAÇIK", title: "Trafik Şefi", role: "admin" },
    { sicil: "1049", name: "Serkan GÜLŞEN", title: "Trafik Kapama Ekip Başı.", role: "user" },
    { sicil: "1293", name: "İbrahim KAYA", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1540", name: "Mahsun GEYİKGEN", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1051", name: "Aziz ZONGÜR", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1248", name: "Orhan KARAMAN", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1053", name: "Zakir DAĞ", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1939", name: "Kadir CANBOLAT", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1952", name: "Oğuz BOZKURT", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1933", name: "Batuhan YALINIZ", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1989", name: "Volkan KÖSE", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1173", name: "Aykut SAVGAT", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1342", name: "Eray DUĞAN", title: "Trafik Teknikeri", role: "user" },
    { sicil: "1343", name: "Harun AKGÜL", title: "Trafik Teknikeri", role: "user" },
    { sicil: "2167", name: "Cihan BERBER", title: "Trafik Kapama Şoförü", role: "user" }
  ],

  init() {
    setTimeout(() => {
      this.showScreen('loginScreen');
    }, 1500);

    this.bindEvents();
    this.initCanvas();
    this.initSignaturePads();
    this.renderTeamsTable();
    this.setupEnterToNext();
    
    if (!localStorage.getItem('kmo_personnel')) {
       localStorage.setItem('kmo_personnel', JSON.stringify(this.defaultPersonnel));
    }
  },

  showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active', 'hidden'));
    document.querySelectorAll('.screen').forEach(el => {
      if(el.id === screenId) {
        el.classList.add('active');
      } else {
        el.classList.add('hidden');
      }
    });

    if (screenId === 'reportWizardScreen') {
      this.startWizard();
    }
    if (screenId === 'adminScreen') {
      this.renderAdminPanel();
    }
  },

  bindEvents() {
    document.getElementById('btnNewAccident').onclick = () => this.showScreen('reportWizardScreen');
    document.getElementById('btnRoadClosure').onclick = () => this.showScreen('roadClosureScreen');
  },

  setupEnterToNext() {
      document.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
              if (e.target.tagName.toLowerCase() === 'textarea') return;
              if (e.target.tagName.toLowerCase() === 'button') return;

              e.preventDefault();
              const focusableElements = Array.from(document.querySelectorAll('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'));
              const visibleElements = focusableElements.filter(el => {
                  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
              });
              const index = visibleElements.indexOf(e.target);
              if (index > -1 && index < visibleElements.length - 1) {
                  visibleElements[index + 1].focus();
              }
          }
      });
  },

  doLogin() {
    const user = document.getElementById('loginUsername').value.trim();
    const pass = document.getElementById('loginPassword').value.trim();
    
    if(!user || !pass) {
      alert("Lütfen sicil numaranızı ve parolanızı girin.");
      return;
    }

    const personnelList = JSON.parse(localStorage.getItem('kmo_personnel') || '[]');
    const foundUser = personnelList.find(p => p.sicil === user && pass === p.sicil);
    
    if (!foundUser) {
       alert("Hatalı Sicil No veya Parola! Sisteme kayıtlı değilsiniz veya parola hatalı.");
       return;
    }
    
    localStorage.setItem("kmo_active_user", foundUser.name);
    localStorage.setItem("kmo_active_user_data", JSON.stringify(foundUser));
    
    const profileSpan = document.querySelector('.user-profile span');
    if(profileSpan) profileSpan.innerText = foundUser.name;

    this.showScreen('dashboardScreen');
    this.loadLocalReports();

    const adminBtn = document.getElementById('btnAdminPanel');
    if (adminBtn) {
        if (foundUser.role === 'admin') adminBtn.classList.remove('hidden');
        else adminBtn.classList.add('hidden');
    }
  },

  startWizard() {
    const step4 = document.getElementById('step4');
    const step5 = document.getElementById('step5');
    if (step4 && step5 && step5.previousElementSibling !== step4) {
       step5.parentNode.insertBefore(step4, step5);
    }

    this.currentStep = 1;
    this.hasHighwayDamage = false;
    this.reportData = { 
        id: 'KMO-' + new Date().getFullYear() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase(), 
        photos: []
    };
    
    const activeUserData = JSON.parse(localStorage.getItem("kmo_active_user_data"));
    if (activeUserData) {
        document.getElementById('staffName').value = activeUserData.name;
    }
    
    const gallery = document.getElementById('photoGallery');
    if(gallery) gallery.innerHTML = '';
    
    const now = new Date();
    const localIso = (new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString());
    document.getElementById('incidentDate').value = localIso.slice(0, 10);
    if(document.getElementById('incidentTime')) document.getElementById('incidentTime').value = localIso.slice(11, 16);
    
    document.getElementById('vehicleCount').value = 1;
    this.renderVehicleFields(1);

    this.usedVehiclesCount = 0;
    const uc = document.getElementById('usedVehiclesContainer');
    if(uc) uc.innerHTML = '';
    this.personnelCount = 0;
    const pc = document.getElementById('personnelContainer');
    if(pc) pc.innerHTML = '';
    
    this.dikmeCount = 0;
    const dc = document.getElementById('dikmeContainer');
    if(dc) dc.innerHTML = '';
    this.addDikmeRow(); // Add one default row at start

    const staffInput = document.getElementById('staffName');
    if(staffInput) staffInput.value = localStorage.getItem('kmo_active_user') || '';

    this.updateWizardUI();
  },

  toggleDamageStep(hasDamage) {
    this.hasHighwayDamage = hasDamage;
  },

  nextStep() {
    if (this.currentStep < this.totalSteps) {
      if(this.currentStep === 4 && !this.hasHighwayDamage) {
         this.currentStep += 2; // Skip step 5
      } else {
         this.currentStep++;
      }
      this.updateWizardUI();
    }
  },

  prevStep() {
    if (this.currentStep > 1) {
      if(this.currentStep === 6 && !this.hasHighwayDamage) {
         this.currentStep -= 2; // Skip step 5 backwards
      } else {
         this.currentStep--;
      }
      this.updateWizardUI();
    }
  },

  updateWizardUI() {
    document.querySelectorAll('.wizard-step').forEach((el, index) => {
      if (index + 1 === this.currentStep) {
        el.classList.remove('hidden');
        el.classList.add('active');
      } else {
        el.classList.add('hidden');
        el.classList.remove('active');
      }
    });

    const progress = (this.currentStep / this.totalSteps) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
    
    const titles = [
      'Adım 1/8: Lokasyon, Hava ve Yol Durumu',
      'Adım 2/8: Araç Bilgileri',
      'Adım 3/8: Genel Tarif',
      'Adım 4/8: Olay Yeri Krokisi',
      'Adım 5/8: Otoyol Hasarları',
      'Adım 6/8: Fotoğraflar',
      'Adım 7/8: Ekipler ve İmzalar',
      'Adım 8/8: Gözden Geçirme'
    ];
    document.getElementById('stepTitle').innerText = titles[this.currentStep - 1];

    document.getElementById('btnPrev').disabled = (this.currentStep === 1);
    
    if (this.currentStep === this.totalSteps) {
       document.getElementById('btnNext').classList.add('hidden');
       this.generateSummary();
    } else {
       document.getElementById('btnNext').classList.remove('hidden');
    }
  },

  toggleForeignCountry(i) {
      const chk = document.getElementById(`isForeign_${i}`);
      const grp = document.getElementById(`countryGroup_${i}`);
      if(chk && grp) {
          if(chk.checked) grp.classList.remove('hidden');
          else grp.classList.add('hidden');
      }
  },

  toggleAccidentOther() {
      const selAccType = document.querySelector('input[name="accidentType"]:checked');
      const otherInput = document.getElementById('accidentTypeOther');
      if(selAccType && selAccType.value === "Diğer") {
          otherInput.classList.remove('hidden');
          otherInput.focus();
      } else {
          otherInput.classList.add('hidden');
          otherInput.value = "";
      }
  },

  toggleBrandInput(i) {
      const sel = document.getElementById(`vBrandSelect_${i}`);
      const manualInput = document.getElementById(`vBrandManual_${i}`);
      if(sel && manualInput) {
          if(sel.value === "Diğer") {
             manualInput.classList.remove('hidden');
             manualInput.focus();
          } else {
             manualInput.classList.add('hidden');
             manualInput.value = "";
          }
      }
  },

  renderVehicleFields(countOverride = null) {
      const el = document.getElementById('vehicleCount');
      if(el && parseInt(el.value) < 1) el.value = 1;

      const count = countOverride || parseInt(el.value) || 1;
      const container = document.getElementById('vehiclesContainer');
      if(!container) return;
      
      container.innerHTML = ''; 
      
      const countries = ["Türkiye", "Almanya", "Bulgaristan", "Gürcistan", "Yunanistan", "Romanya", "Suriye", "Irak", "İran", "Rusya", "Ukrayna", "Sırbistan", "Makedonya", "Bosna Hersek", "Arnavutluk", "Hırvatistan", "Avusturya", "İsviçre", "İtalya", "Hollanda", "Belçika", "Fransa", "Polonya", "Macaristan", "İngiltere", "Azerbaycan", "Ermenistan", "Diğer"];
      const optionsHtml = countries.map(c => `<option value="${c}">${c}</option>`).join('');

      const brands = ["Audi", "BMW", "Chevrolet", "Citroën", "Dacia", "Fiat", "Ford", "Honda", "Hyundai", "Isuzu", "Kia", "Mercedes-Benz", "Nissan", "Opel", "Peugeot", "Renault", "Seat", "Skoda", "Toyota", "Volkswagen", "Volvo", "Scania", "MAN", "DAF", "Iveco", "Renault Trucks", "Ford Trucks", "BMC", "Diğer"];
      const brandOptionsHtml = brands.map(b => `<option value="${b}">${b}</option>`).join('');

      for(let i=1; i<=count; i++) {
        const div = document.createElement('div');
        div.style.border = "1px solid rgba(255,150,0,0.3)";
        div.style.padding = "10px";
        div.style.marginBottom = "10px";
        div.style.borderRadius = "8px";
        div.style.background = "rgba(0,0,0,0.2)";
        
        div.innerHTML = `
          <h4 style="margin-top:0; color:#ff9800; font-size: 0.95rem;">
             Araç ${i} Bilgileri
          </h4>
          <div class="form-group flex-group" style="gap:10px; margin-bottom:5px; align-items:flex-start;">
             <div style="flex:1; display:flex; flex-direction:column; gap:5px;">
               <label style="font-size: 0.8rem; margin:0;">Araç Plakası</label>
               <input type="text" id="vPlate_${i}" placeholder="Örn: 34 ABC 123" oninput="app.formatPlate(this)">
             </div>
             <div style="flex:1; display:flex; flex-direction:column; gap:5px;">
               <label style="font-size: 0.8rem; margin:0;">Yarı Römork / Dorse Plakası</label>
               <input type="text" id="vTrailerPlate_${i}" placeholder="Varsa giriniz" oninput="app.formatPlate(this)">
             </div>
          </div>

          <div class="form-group flex-group" style="gap:10px; margin-bottom:5px; align-items:flex-start;">
             <div style="flex:1; display:flex; flex-direction:column; gap:5px;">
               <label style="font-size: 0.8rem; margin:0;">Markası</label>
               <select id="vBrandSelect_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800" onchange="app.toggleBrandInput(${i})">
                  <option value="" disabled selected>Seçiniz</option>
                 ${brandOptionsHtml}
               </select>
               <input type="text" id="vBrandManual_${i}" class="hidden" placeholder="Marka giriniz">
             </div>
             <div style="flex:1; display:flex; flex-direction:column; gap:5px;">
               <label style="font-size: 0.8rem; margin:0;">Cinsi</label>
               <select id="vType_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800">
                   <option value="" disabled selected>Seçiniz</option>
                  <option value="Otomobil">Otomobil</option>
                  <option value="Motosiklet">Motosiklet</option>
                  <option value="Minibüs">Minibüs</option>
                  <option value="Kamyonet">Kamyonet</option>
                  <option value="Kamyon">Kamyon</option>
                  <option value="Çekici">Çekici</option>
                  <option value="Otobüs">Otobüs</option>
                  <option value="Özel amaçlı">Özel amaçlı</option>
                  <option value="Ambulans">Ambulans</option>
                  <option value="Tanker">Tanker</option>
                  <option value="Diğer">Diğer</option>
               </select>
             </div>
             <div style="flex:1; display:flex; flex-direction:column; gap:5px;">
               <label style="font-size: 0.8rem; margin:0;">Kullanım Amacı</label>
               <select id="vPurpose_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800">
                   <option value="" disabled selected>Seçiniz</option>
                  <option value="Özel">Özel</option>
                  <option value="Ticari">Ticari</option>
                  <option value="Askeri">Askeri</option>
                  <option value="Diğer Kamu Kuruluşu">Diğer Kamu Kuruluşu</option>
                  <option value="Yabancı">Yabancı</option>
               </select>
             </div>
          </div>
          <div style="display:flex; justify-content:flex-end; align-items:center; gap:10px; margin-top:5px;">
             <div class="form-group hidden" id="countryGroup_${i}" style="margin:0; min-width:150px;">
                <select id="countrySelect_${i}" style="background-color:rgba(10,51,96,0.3); border-color:#ff9800; width:100%; font-size:0.8rem; padding:4px;">
                  <option value="" disabled selected>Ülke Seçin</option>
                  ${optionsHtml}
                </select>
             </div>
             <label style="font-size:0.85rem; color:#fff; cursor:pointer; background:rgba(255,150,0,0.2); padding:5px 10px; border-radius:5px; border:1px solid #ff9800; display:flex; align-items:center; gap:5px; margin:0;">
                <input type="checkbox" id="isForeign_${i}" onchange="app.toggleForeignCountry(${i})"> Yabancı Plaka 🌍
             </label>
          </div>
        `;
        container.appendChild(div);
      }
  },

  addUsedVehicleRow() {
     this.usedVehiclesCount++;
     const i = this.usedVehiclesCount;
     const div = document.createElement('div');
     div.className = 'form-group flex-group';
     div.style.gap = '5px';
     div.style.marginBottom = '5px';
     div.innerHTML = `
        <input type="text" id="uv_cinsi_${i}" placeholder="Cinsi" style="flex:1;">
        <input type="text" id="uv_plaka_${i}" placeholder="Plaka" style="flex:1;" oninput="app.formatPlate(this)">
        <input type="text" id="uv_sure_${i}" placeholder="Süre" style="flex:1;">
        <input type="text" id="uv_mesafe_${i}" placeholder="Mesafe" style="flex:1;">
        <input type="text" id="uv_aciklama_${i}" placeholder="Açıklama" style="flex:1.5;">
     `;
     document.getElementById('usedVehiclesContainer').appendChild(div);
  },

  addDikmeRow() {
     this.dikmeCount++;
     const i = this.dikmeCount;
     const div = document.createElement('div');
     div.className = 'form-group flex-group';
     div.style.gap = '10px';
     div.style.marginBottom = '5px';
     div.innerHTML = `
        <div style="flex:1;"><label>Hasarlı Dikme (Adet)</label><input type="number" id="dmg_DikmeAdet_${i}" min="0" placeholder="Adet"></div>
        <div style="flex:1;"><label>Dikme Boyutu</label><input type="text" id="dmg_DikmeBoyut_${i}" placeholder="Boyut (Örn: C120)"></div>
     `;
     document.getElementById('dikmeContainer').appendChild(div);
  },

  addPersonnelRow() {
     this.personnelCount++;
     const i = this.personnelCount;
     const div = document.createElement('div');
     div.className = 'form-group flex-group';
     div.style.gap = '5px';
     div.style.marginBottom = '5px';
     div.innerHTML = `
        <input type="text" id="p_muh_${i}" placeholder="Müh." style="flex:1;">
        <input type="text" id="p_tek_${i}" placeholder="Tek." style="flex:1;">
        <input type="text" id="p_usta_${i}" placeholder="Usta" style="flex:1;">
        <input type="text" id="p_sofor_${i}" placeholder="Şoför" style="flex:1;">
        <input type="text" id="p_isci_${i}" placeholder="İşçi" style="flex:1;">
        <input type="text" id="p_aciklama_${i}" placeholder="Açıklama" style="flex:1.5;">
     `;
     document.getElementById('personnelContainer').appendChild(div);
  },

  renderTeamsTable() {
     const tbody = document.getElementById('teamsTbody');
     if(!tbody) return;
     const teams = ["TRAFİK DEVRİYE", "BAKIM EKİBİ", "AMBULANS", "POLİS", "JANDARMA", "İTFAİYE", "ÇEKİCİ"];
     tbody.innerHTML = '';
     teams.forEach((t, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
           <td style="font-weight:bold; text-align:left;">
              ${t}
           </td>
           <td>
              <select id="teamSource_${i}" style="font-size:0.8rem; padding:2px; width:100%; border:1px solid #ff9800; border-radius:4px; background:rgba(255,255,255,0.1); color:white;">
                 <option value="" style="color:black;">Seçiniz</option>
                 <option value="161" style="color:black;">161</option>
                 <option value="Devriye" style="color:black;">Devriye</option>
                 <option value="İhbar" style="color:black;">İhbar</option>
              </select>
           </td>
           <td><input type="time" id="teamCall_${i}"></td>
           <td><input type="time" id="teamArrive_${i}"></td>
           <td><input type="text" id="teamPlate_${i}" placeholder="Plaka" oninput="app.formatPlate(this)"></td>
           <td><button type="button" class="btn-secondary" style="padding: 4px 8px; font-size: 0.8rem;" onclick="app.uploadTeamPhoto(${i})">📷 Ekle</button>
               <input type="file" id="teamPhotoInput_${i}" class="hidden" accept="image/*" onchange="app.handleTeamPhoto(${i}, event)">
               <span id="teamPhotoCheck_${i}"></span>
           </td>
        `;
        tbody.appendChild(tr);
     });
  },
  
  teamPhotos: {},
  uploadTeamPhoto(idx) {
     document.getElementById('teamPhotoInput_' + idx).click();
  },
  handleTeamPhoto(idx, event) {
     const file = event.target.files[0];
     if(!file) return;
     this.compressImage(file, 800, 800, 0.6, (compressedDataUrl) => {
         this.teamPhotos[idx] = compressedDataUrl;
         document.getElementById('teamPhotoCheck_' + idx).innerText = "✅";
     });
  },

  getCoordinate(targetId) {
    const el = document.getElementById(targetId);
    el.innerText = "GPS aranıyor...";
    setTimeout(() => {
      const lat = (41.0 + Math.random()).toFixed(5);
      const lng = (28.0 + Math.random()).toFixed(5);
      el.innerText = `Enlem: ${lat}, Boylam: ${lng}`;
      this.reportData.gps = `${lat}, ${lng}`;
    }, 800);
  },

  // ---- CANVAS SKETCHPAD ---- //
  initCanvas() {
    const canvas = document.getElementById('sketchCanvas');
    if(!canvas) return;
    this.canvasCtx = canvas.getContext('2d');
    canvas.width = window.innerWidth > 600 ? 560 : window.innerWidth - 80;
    canvas.height = 200;
    canvas.style.touchAction = 'none';

    this.clearCanvas();

    const startDraw = (e) => {
        this.isDrawing = true;
        const ctx = this.canvasCtx;
        ctx.beginPath();
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        ctx.moveTo(clientX - rect.left, clientY - rect.top);
    };

    const draw = (e) => {
        if (!this.isDrawing) return;
        e.preventDefault();
        const ctx = this.canvasCtx;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'red';
        
        ctx.lineTo(clientX - rect.left, clientY - rect.top);
        ctx.stroke();
    };

    const stopDraw = () => {
        this.isDrawing = false;
        if(this.canvasCtx) this.canvasCtx.closePath();
    };

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDraw);
    canvas.addEventListener('mouseout', stopDraw);
    
    canvas.addEventListener('touchstart', startDraw, {passive: false});
    canvas.addEventListener('touchmove', draw, {passive: false});
    canvas.addEventListener('touchend', stopDraw);
  },

  clearCanvas() {
    if(!this.canvasCtx) return;
    const canvas = document.getElementById('sketchCanvas');
    this.canvasCtx.fillStyle = 'white';
    this.canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
  },

  saveCanvas() {
    const canvas = document.getElementById('sketchCanvas');
    this.reportData.sketchDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    alert('Kroki Kaydedildi.');
  },

  // ---- SIGNATURE PADS ---- //
  initSignaturePads() {
    ['staffSignature', 'involvedSignature'].forEach(id => {
       const canvas = document.getElementById(id);
       if(!canvas) return;
       const ctx = canvas.getContext('2d');
       
       canvas.width = canvas.parentElement.clientWidth || 250;
       canvas.height = 100;
       canvas.style.touchAction = 'none';
       
       ctx.fillStyle = '#f8f9fa';
       ctx.fillRect(0, 0, canvas.width, canvas.height);
       canvas.isModified = false;
       
       let isDown = false;
       
       const startSig = (e) => {
           isDown = true;
           ctx.beginPath();
           const rect = canvas.getBoundingClientRect();
           const clientX = e.clientX || (e.touches && e.touches[0].clientX);
           const clientY = e.clientY || (e.touches && e.touches[0].clientY);
           ctx.moveTo(clientX - rect.left, clientY - rect.top);
       };

       const drawSig = (e) => {
           if (!isDown) return;
           canvas.isModified = true;
           e.preventDefault();
           const rect = canvas.getBoundingClientRect();
           const clientX = e.clientX || (e.touches && e.touches[0].clientX);
           const clientY = e.clientY || (e.touches && e.touches[0].clientY);
           ctx.lineWidth = 2;
           ctx.lineCap = 'round';
           ctx.lineJoin = 'round';
           ctx.strokeStyle = 'black';
           ctx.lineTo(clientX - rect.left, clientY - rect.top);
           ctx.stroke();
       };
       
       const stopSig = () => {
           isDown = false;
           ctx.closePath();
       };

       canvas.addEventListener('mousedown', startSig);
       canvas.addEventListener('mousemove', drawSig);
       canvas.addEventListener('mouseup', stopSig);
       canvas.addEventListener('mouseout', stopSig);
       
       canvas.addEventListener('touchstart', startSig, {passive: false});
       canvas.addEventListener('touchmove', drawSig, {passive: false});
       canvas.addEventListener('touchend', stopSig);
    });
  },

  clearSignature(id) {
    const canvas = document.getElementById(id);
    if(canvas) {
       const ctx = canvas.getContext('2d');
       ctx.fillStyle = '#f8f9fa';
       ctx.fillRect(0, 0, canvas.width, canvas.height);
       ctx.beginPath();
       canvas.isModified = true;
       if(id === 'staffSignature') this.reportData.staffSig = '';
       if(id === 'involvedSignature') this.reportData.involvedSig = '';
    }
  },

  compressImage(file, maxWidth, maxHeight, quality, callback) {
     const reader = new FileReader();
     reader.onload = (e) => {
         const img = new Image();
         img.crossOrigin = "Anonymous";
         img.onload = () => {
             const canvas = document.createElement('canvas');
             let width = img.width;
             let height = img.height;
             if (width > height) {
                 if (width > maxWidth) {
                     height = Math.round(height * (maxWidth / width));
                     width = maxWidth;
                 }
             } else {
                 if (height > maxHeight) {
                     width = Math.round(width * (maxHeight / height));
                     height = maxHeight;
                 }
             }
             canvas.width = width;
             canvas.height = height;
             const ctx = canvas.getContext('2d');
             ctx.drawImage(img, 0, 0, width, height);
             callback(canvas.toDataURL('image/jpeg', quality));
         };
         img.src = e.target.result;
     };
     reader.readAsDataURL(file);
  },

  handleSketchBgUpload(event) {
     const file = event.target.files[0];
     if(!file) return;
     const reader = new FileReader();
     reader.onload = (e) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
           const canvas = document.getElementById('sketchCanvas');
           this.canvasCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = e.target.result;
     };
     reader.readAsDataURL(file);
     event.target.value = '';
  },

  handlePhotoUpload(event) {
     const files = event.target.files;
     if(!files || files.length === 0) return;
     if(!this.reportData.photos) this.reportData.photos = [];
     const gallery = document.getElementById('photoGallery');
     
     Array.from(files).forEach(file => {
        this.compressImage(file, 800, 800, 0.6, (compressedDataUrl) => {
           this.reportData.photos.push(compressedDataUrl);
           const img = document.createElement('img');
           img.src = compressedDataUrl;
           img.style.width = '80px'; 
           img.style.height = '60px';
           img.style.objectFit = 'cover'; 
           img.style.borderRadius = '8px';
           img.style.marginRight = '8px';
           img.style.marginBottom = '8px';
           gallery.appendChild(img);
        });
     });
     event.target.value = '';
  },

  handlePdfLogoUpload(event) {
      const file = event.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
          localStorage.setItem('kmo_pdf_logo', e.target.result);
          alert('Kurum logosu başarıyla cihaza kaydedildi! Bundan sonra oluşturacağınız tüm PDF raporlarında sol üst köşede görünecektir.');
      };
      reader.readAsDataURL(file);
      event.target.value = '';
   },

  generateSummary() {
    const pNo = document.getElementById('vPlate_1') ? document.getElementById('vPlate_1').value : 'Bilinmiyor';
    const selAccType = document.querySelector('input[name="accidentType"]:checked');
    let accType = selAccType ? selAccType.value : 'Belirtilmedi';
    if(accType === 'Diğer') {
        const customType = document.getElementById('accidentTypeOther').value.trim();
        if(customType) accType = 'Diğer: ' + customType;
    }
    
    const html = `
      <p><strong>Rapor No:</strong> ${this.reportData.id}</p>
      <p><strong>Kaza Türü:</strong> ${accType}</p>
      <p><strong>Araç Sayısı:</strong> ${document.getElementById('vehicleCount').value || 1}</p>
      <p><strong>Araç 1 Plaka:</strong> ${pNo}</p>
      <p><strong>Hasar Durumu:</strong> ${this.hasHighwayDamage ? 'VAR (Arka Sayfa Eklenecek)' : 'YOK'}</p>
    `;
    document.getElementById('summaryContent').innerHTML = html;
  },

  async saveAndExport() {
     try {
     const reports = JSON.parse(localStorage.getItem('kmo-reports') || '[]');
     const existingIdx = reports.findIndex(x => x.id === this.reportData.id);
     
     this.reportData.date = `${document.getElementById('incidentDate')?.value || ''} ${document.getElementById('incidentTime')?.value || ''}`.trim() || 'Tarih Yok';
     this.reportData.reportCreationTime = new Date().toLocaleString('tr-TR') + (existingIdx > -1 ? " (Düzenlendi)" : "");
     
     this.reportData.incidentDate = document.getElementById('incidentDate')?.value || '';
     this.reportData.incidentTime = document.getElementById('incidentTime')?.value || '';
     this.reportData.roadSectionName = document.getElementById('roadSectionName')?.value || '';
     this.reportData.incidentKm = document.getElementById('incidentKm')?.value || '';
     this.reportData.kkNo = document.getElementById('kkNo')?.value || '';
     
     const selDir = document.querySelector('input[name="direction"]:checked');
     this.reportData.direction = selDir ? selDir.value : '';
     const selWea = document.querySelector('input[name="weather"]:checked');
     this.reportData.weatherCondition = selWea ? selWea.value : '';
     const selRoad = document.querySelector('input[name="road"]:checked');
     this.reportData.roadCondition = selRoad ? selRoad.value : '';
     
     const selAccType = document.querySelector('input[name="accidentType"]:checked');
     let accTypeVal = selAccType ? selAccType.value : 'Belirtilmedi';
     if(accTypeVal === 'Diğer') {
     const customType = document.getElementById('accidentTypeOther')?.value || '';
         if(customType) accTypeVal = 'Diğer: ' + customType.trim();
     }
     this.reportData.accidentType = accTypeVal;

     const vCount = parseInt(document.getElementById('vehicleCount')?.value || 1) || 1;
     this.reportData.vehicleCount = vCount;
     this.reportData.involvedVehicles = [];
     for(let i=1; i<=vCount; i++) {
        const isF = document.getElementById(`isForeign_${i}`)?.checked || false;
        const ctry = document.getElementById(`countrySelect_${i}`)?.value || 'Türkiye';
        
        const brandSel = document.getElementById(`vBrandSelect_${i}`);
        let brandVal = brandSel ? brandSel.value : '';
        if(brandVal === "Diğer") {
           brandVal = document.getElementById(`vBrandManual_${i}`)?.value || "Diğer";
        }

        this.reportData.involvedVehicles.push({
           plate: document.getElementById(`vPlate_${i}`)?.value || '',
           trailerPlate: document.getElementById(`vTrailerPlate_${i}`)?.value || '',
           isForeign: isF,
           country: isF ? ctry : 'Türkiye',
           brand: brandVal,
           type: document.getElementById(`vType_${i}`)?.value || '',
           purpose: document.getElementById(`vPurpose_${i}`)?.value || ''
        });
     }

     this.reportData.statement = document.getElementById('driverStatement').value;
     this.reportData.hasHighwayDamage = this.hasHighwayDamage;
     this.reportData.author = localStorage.getItem("kmo_active_user") || "Bilinmiyor";
     
     // Teams
     const teamsArray = [];
     const teams = ["TRAFİK DEVRİYE", "BAKIM EKİBİ", "AMBULANS", "POLİS", "JANDARMA", "İTFAİYE", "ÇEKİCİ"];
     teams.forEach((t, i) => {
         const source = document.getElementById(`teamSource_${i}`)?.value || '';
         const callTime = document.getElementById(`teamCall_${i}`)?.value || '';
         const arriveTime = document.getElementById(`teamArrive_${i}`)?.value || '';
         const plate = document.getElementById(`teamPlate_${i}`)?.value || '';
         const photo = this.teamPhotos[i] || null;
         if(source || callTime || arriveTime || plate || photo) {
            teamsArray.push({ name: t, source, callTime, arriveTime, plate, photo });
         }
      });
     this.reportData.teamsArray = teamsArray;

     // Page 2 Damage Details
     if(this.hasHighwayDamage) {
         this.reportData.damageData = {
             H2W4_Avr: document.getElementById('dmg_H2W4_Avr').value,
             H2W4_Ana: document.getElementById('dmg_H2W4_Ana').value,
             H1W4: document.getElementById('dmg_H1W4').value,
             H4bW4_Kopru: document.getElementById('dmg_H4bW4_Kopru').value,
             H4bW5: document.getElementById('dmg_H4bW5').value,
             H2W4_Kopru: document.getElementById('dmg_H2W4_Kopru').value,
             Telcit: document.getElementById('dmg_Telcit').value,
             Dikme: document.getElementById('dmg_Dikme') ? document.getElementById('dmg_Dikme').value : '',
             DikmeBoyut: document.getElementById('dmg_DikmeBoyut')?.value,
             
             BilgiLevha: document.getElementById('dmg_BilgiLevha').value,
             StdLevha: document.getElementById('dmg_StdLevha').value,
             Konstruksiyon: document.getElementById('dmg_Konstruksiyon').value,
             IkazRomorku: document.getElementById('dmg_IkazRomorku').value,
             TrafikIsaretAciklama: document.getElementById('dmg_TrafikIsaretAciklama').value,

             Asinma: document.getElementById('dmg_Asinma').value,
             Binder: document.getElementById('dmg_Binder').value,
             YolCizgi: document.getElementById('dmg_YolCizgi').value,
             OfsetTaramasi: document.getElementById('dmg_OfsetTaramasi').value,
             StdOk: document.getElementById('dmg_StdOk').value,
             StdCiftOk: document.getElementById('dmg_StdCiftOk').value,

             Telefon: document.getElementById('dmg_Telefon').value,
             GecisKapi: document.getElementById('dmg_GecisKapi').value,
             KanalKapak: document.getElementById('dmg_KanalKapak').value,
             YanginDolap: document.getElementById('dmg_YanginDolap').value,
             YolButonu: document.getElementById('dmg_YolButonu').value,
             TunelAciklama: document.getElementById('dmg_TunelAciklama').value,

             DusumOlugu: document.getElementById('dmg_DusumOlugu').value,
             Hendek: document.getElementById('dmg_Hendek').value,
             Istinat: document.getElementById('dmg_Istinat').value,
             Menhol: document.getElementById('dmg_Menhol').value,
             Tretuvar: document.getElementById('dmg_Tretuvar').value,
             Derz: document.getElementById('dmg_Derz').value,

             Cim: document.getElementById('dmg_Cim').value,
             Sev: document.getElementById('dmg_Sev').value,
             Agac: document.getElementById('dmg_Agac').value,
             Bitki: document.getElementById('dmg_Bitki').value,
             PeyzajAciklama: document.getElementById('dmg_PeyzajAciklama').value
         };

         this.reportData.damageData.dikmeler = [];
         for(let i=1; i<=this.dikmeCount; i++) {
             const adet = document.getElementById(`dmg_DikmeAdet_${i}`)?.value;
             const boyut = document.getElementById(`dmg_DikmeBoyut_${i}`)?.value;
             if(adet || boyut) {
                 this.reportData.damageData.dikmeler.push({ adet: adet, boyut: boyut });
             }
         }

         this.reportData.usedVehicles = [];
         for(let i=1; i<=this.usedVehiclesCount; i++) {
             const cinsi = document.getElementById(`uv_cinsi_${i}`)?.value;
             if(cinsi) {
                this.reportData.usedVehicles.push({
                   cinsi: cinsi,
                   plaka: document.getElementById(`uv_plaka_${i}`)?.value || "",
                   sure: document.getElementById(`uv_sure_${i}`)?.value || "",
                   mesafe: document.getElementById(`uv_mesafe_${i}`)?.value || "",
                   aciklama: document.getElementById(`uv_aciklama_${i}`)?.value || ""
                });
             }
         }

         this.reportData.personnel = [];
         for(let i=1; i<=this.personnelCount; i++) {
             const muh = document.getElementById(`p_muh_${i}`)?.value;
             if(muh || document.getElementById(`p_tek_${i}`)?.value || document.getElementById(`p_usta_${i}`)?.value || document.getElementById(`p_sofor_${i}`)?.value || document.getElementById(`p_isci_${i}`)?.value) {
                 this.reportData.personnel.push({
                    muh: muh || "",
                    tek: document.getElementById(`p_tek_${i}`)?.value || "",
                    usta: document.getElementById(`p_usta_${i}`)?.value || "",
                    sofor: document.getElementById(`p_sofor_${i}`)?.value || "",
                    isci: document.getElementById(`p_isci_${i}`)?.value || "",
                    aciklama: document.getElementById(`p_aciklama_${i}`)?.value || ""
                 });
             }
         }
     }

     this.reportData.statement = document.getElementById('driverStatement')?.value || '';
     this.reportData.hasHighwayDamage = this.hasHighwayDamage;
     this.reportData.author = localStorage.getItem("kmo_active_user") || "Bilinmiyor";

     // Signatures
     this.reportData.staffName = document.getElementById('staffName')?.value || '';
     this.reportData.involvedName = document.getElementById('involvedName')?.value || '';
     
     const staffCanv = document.getElementById('staffSignature');
     if(staffCanv && (staffCanv.isModified || !this.reportData.staffSig)) {
         this.reportData.staffSig = staffCanv.toDataURL('image/png');
     }
     const invCanv = document.getElementById('involvedSignature');
     if(invCanv && (invCanv.isModified || !this.reportData.involvedSig)) {
         this.reportData.involvedSig = invCanv.toDataURL('image/png');
     }

     if(existingIdx > -1) {
         reports[existingIdx] = this.reportData;
     } else {
         reports.unshift(this.reportData);
     }
     
     localStorage.setItem('kmo-reports', JSON.stringify(reports));

     await this.generatePdfFromData(this.reportData);

     this.showScreen('dashboardScreen');
     this.loadLocalReports();
     } catch (err) {
         console.error(err);
         alert("Kaydetme sırasında hata oluştu:\n" + err.message);
     }
  },

  async pushGeoJsonAlert() {
      const road = document.getElementById('rcRoad').value;
      const km = document.getElementById('rcKm').value;
      const dir = document.getElementById('rcDirection').value;
      const lanesSelect = document.getElementById('rcLanes');
      const lanes = Array.from(lanesSelect.selectedOptions).map(o => o.value);
      const reason = document.getElementById('rcReason').value;
      const duration = document.getElementById('closureDuration').value;
      
      if(!road || !km || lanes.length === 0) {
         alert("Lütfen otoyol, km ve şerit bilgilerini eksiksiz girin.");
         return;
      }

      const btn = document.getElementById('btnPush');
      const resultBox = document.getElementById('pushResult');
      
      btn.innerHTML = '<div class="spinner" style="width:20px; height:20px; border-width: 3px; display:inline-block; vertical-align:middle; margin-right:10px; margin-bottom:0;"></div> Sunucuya Bağlanıyor...';
      btn.disabled = true;
      btn.classList.remove('pulse');
      resultBox.classList.add('hidden');

      // 1. Create realistic GeoJSON Payload
      const geoJsonPayload = {
         "type": "FeatureCollection",
         "features": [
            {
               "type": "Feature",
               "properties": {
                  "roadName": road,
                  "direction": dir,
                  "kmPoint": km,
                  "closedLanes": lanes,
                  "reason": reason,
                  "estimatedDuration": duration,
                  "status": "CLOSED",
                  "timestamp": new Date().toISOString(),
                  "source": "KMO_TRAFIK_APP"
               },
               "geometry": {
                  "type": "Point",
                  // Mock coordinates for demonstration
                  "coordinates": [(28.0 + (Math.random()*0.5)).toFixed(5), (41.0 + (Math.random()*0.5)).toFixed(5)]
               }
            }
         ]
      };

      try {
          // 2. REAL FETCH API SIMULATION
          const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify(geoJsonPayload)
          });
          
          if(!response.ok) throw new Error("Sunucu yanıt vermedi");
          
          // Yapay gecikme (Gerçekçilik katmak için)
          await new Promise(r => setTimeout(r, 1500));

          btn.innerHTML = '📡 Haritalara (Yandex) Bildir';
          btn.disabled = false;
          btn.classList.add('pulse');
          
          resultBox.classList.remove('hidden');
          document.getElementById('pushJsonOutput').innerText = JSON.stringify(geoJsonPayload, null, 2);

      } catch (err) {
          btn.innerHTML = '📡 Haritalara (Yandex) Bildir';
          btn.disabled = false;
          btn.classList.add('pulse');
          alert("Push işlemi sırasında ağ hatası oluştu: " + err.message);
      }
  },

  formatPlate(el) {
     if (!el) return;
     let val = el.value.toUpperCase();
     val = val.replace(/Ğ/g, 'G').replace(/Ü/g, 'U').replace(/Ş/g, 'S')
              .replace(/İ/g, 'I').replace(/Ö/g, 'O').replace(/Ç/g, 'C');
     val = val.replace(/[^A-Z0-9 ]/g, '');

     let isForeign = false;
     if (el.id.startsWith('vPlate_') || el.id.startsWith('vTrailerPlate_')) {
        let parts = el.id.split('_');
        let idx = parts[1];
        let chk = document.getElementById(`vForeign_${idx}`);
        if (chk && chk.checked) {
            isForeign = true;
        }
     }

     if (!isForeign) {
         let noSpace = val.replace(/\s+/g, '');
         let match = noSpace.match(/^(\d{2})([A-Z]{1,3})(\d{2,5})$/);
         if (match) {
             val = `${match[1]} ${match[2]} ${match[3]}`;
         }
     }

     if (el.value !== val) {
         el.value = val;
     }
  },

  sanitizeTR(str) {
      if (!str) return "";
      const map = {
          'ç': 'c', 'Ç': 'C', 'ğ': 'g', 'Ğ': 'G',
          'ı': 'i', 'İ': 'I', 'ö': 'o', 'Ö': 'O',
          'ş': 's', 'Ş': 'S', 'ü': 'u', 'Ü': 'U'
      };
      return String(str).replace(/[çÇğĞıİöÖşŞüÜ]/g, match => map[match]);
  },

  generatePdfFromData(data) {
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
               { label: "Telçit Hasarı", val: d.Telcit, unit: "m/m²" }
            );

            if (d.dikmeler && d.dikmeler.length > 0) {
               d.dikmeler.forEach((dikme, i) => {
                  const lbl = d.dikmeler.length > 1 ? `Hasarlı Dikme ${i+1}` : `Hasarlı Dikme`;
                  const vAdet = dikme.adet ? `${dikme.adet} Adet` : '';
                  const vBoyut = dikme.boyut ? `(${dikme.boyut})` : '';
                  damages.push({ label: lbl, val: `${vAdet} ${vBoyut}`.trim(), unit: "" });
               });
            } else {
               damages.push({ label: "Hasarlı Dikme", val: d.Dikme ? `${d.Dikme} Adet ${d.DikmeBoyut ? '('+d.DikmeBoyut+')' : ''}` : '', unit: "" });
            }

            damages.push(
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
               const fStr = v.isForeign ? ` <span style="color:#e74c3c;">(Yabancı Plaka: ${v.country})</span>` : '';
               vehiclesHtml += `
                 <div style="background: #f9f9f9; border-left: 4px solid #f07b00; padding: 10px; margin-bottom: 10px;">
                    <strong>Araç ${i+1}:</strong> ${v.plate || 'Plaka Yok'} ${fStr} <br>
                    <strong>Marka/Cins:</strong> ${v.brand || 'Seçilmedi'} / ${v.type || 'Seçilmedi'} <br>
                    <strong>Kullanım Amacı:</strong> ${v.purpose || 'Seçilmedi'} <br>
                    ${v.trailerPlate ? `<strong>Römork Plakası:</strong> ${v.trailerPlate}` : ''}
                 </div>
               `;
            });
         }

         let html = `
            <div id="pdf-content-wrapper" style="width: 210mm; min-height: 297mm; padding: 20mm; background: white; font-family: 'Helvetica', 'Arial', sans-serif; color: #333; position: relative; box-sizing: border-box;">
               <!-- Watermark -->
               <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; color: rgba(200,200,200,0.15); font-weight: bold; white-space: nowrap; pointer-events: none; z-index: 1;">
                  KUZEY MARMARA OTOYOLU
               </div>
               
               <div style="position: relative; z-index: 2;">
                   <!-- Header -->
                   <div style="border-bottom: 3px solid #0a3360; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; gap: 20px;">
                      <div style="display: flex; align-items: center; gap: 15px; flex: 1;">
                         ${localStorage.getItem('kmo_pdf_logo') ? `<img src="${localStorage.getItem('kmo_pdf_logo')}" style="height: 50px; width: auto; object-fit: contain; flex-shrink: 0;" />` : ''}
                         <div>
                            <h2 style="color: #0a3360; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; margin: 0; font-weight: 600; letter-spacing: 0.5px;">TRAFİK DEVRİYE OLAY/KAZA TESPİT TUTANAĞI</h2>
                         </div>
                      </div>
                      <div style="min-width: 220px;">
                         <table style="font-size: 12px; color: #d32f2f; margin-left: auto; text-align: left; line-height: 1.4; border: none; border-collapse: collapse;">
                            <tr><td style="font-weight: bold; padding-right: 8px; border: none; padding-bottom: 2px;">Rapor No:</td><td style="border: none; padding-bottom: 2px;">${data.id}</td></tr>
                            <tr><td style="font-weight: bold; padding-right: 8px; border: none; padding-bottom: 2px;">Kaza Türü:</td><td style="border: none; padding-bottom: 2px;">${data.accidentType || 'Belirtilmedi'}</td></tr>
                            <tr><td style="font-weight: bold; padding-right: 8px; border: none; padding-bottom: 2px;">Olay Zamanı:</td><td style="border: none; padding-bottom: 2px;">${data.date}</td></tr>
                         </table>
                      </div>
                   </div>

                   <!-- Section: Lokasyon -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Lokasyon ve Ortam Bilgileri</h3>
                   <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; width: 25%;"><strong>Yol Bölümü:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd; width: 25%;">${data.roadSectionName || '-'}</td>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5; width: 25%;"><strong>Taşıma Yolu (Yön):</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd; width: 25%;">${data.direction || '-'}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>Otoyol Proje Km:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">${data.incidentKm || '-'}</td>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>K.K. No:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">${data.kkNo || '-'}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>Hava Durumu:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">${data.weatherCondition || '-'}</td>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>Yol Durumu:</strong></td>
                       <td style="padding: 8px; border: 1px solid #ddd;">${data.roadCondition || '-'}</td>
                     </tr>
                     <tr>
                       <td style="padding: 8px; border: 1px solid #ddd; background: #f5f5f5;"><strong>GPS Koordinatı:</strong></td>
                       <td colspan="3" style="padding: 8px; border: 1px solid #ddd;">${data.gps || 'Alınmadı'}</td>
                     </tr>
                   </table>

                   <!-- Section: Araçlar -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Kazaya Karışan Araçlar</h3>
                   <div style="font-size: 12px; margin-bottom: 20px;">
                      ${vehiclesHtml || '<p>Araç bilgisi girilmedi.</p>'}
                   </div>

                   <!-- Section: Genel Tarif -->
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Olayın Genel Tarifi</h3>
                   <div style="font-size: 12px; border: 1px solid #ddd; padding: 10px; margin-bottom: 20px; min-height: 80px; background: #fafafa; white-space: pre-wrap;">${data.statement || '-'}</div>

                   <!-- Section: Kroki -->
                   ${data.sketchDataUrl ? `
                     <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Olay Yeri Krokisi</h3>
                     <div style="border: 2px solid #ddd; padding: 5px; margin-bottom: 20px; text-align:center;">
                        <img src="${data.sketchDataUrl}" style="max-width: 100%; height: auto; max-height: 350px;" />
                     </div>
                   ` : ''}

                   <!-- Section: Hasar -->
                   ${filledDamages.length > 0 ? `<div class="html2pdf__page-break"></div>` : ''}
                   <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px;">Otoyol Altyapı Hasar Özeti</h3>
                   <div style="font-size: 12px; margin-bottom: 20px;">
                      ${filledDamages.length > 0 ? 
                        `<ul style="columns: 2; margin:0; padding-left: 20px;">
                            ${filledDamages.map(d => `<li style="margin-bottom:4px;"><strong>${d.label}:</strong> ${d.val} ${d.unit}</li>`).join('')}
                         </ul>` 
                        : '<p>Otoyol altyapı hasarı kaydı bulunmamaktadır.</p>'
                      }
                   </div>

                   <!-- Section: Müdahale Eden Ekipler -->
                   ${data.teamsArray && data.teamsArray.length > 0 ? `
                     <h3 style="background: #0a3360; color: white; padding: 5px 10px; font-size: 14px; border-radius: 4px; margin-bottom: 10px; page-break-before: auto;">Müdahale Eden Ekipler</h3>
                     <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
                       <tr style="background: #f5f5f5;">
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">Ekip Adı</th>
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">161/Devriye/İhbar</th>
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">Çağrı/Varış</th>
                         <th style="padding: 6px; border: 1px solid #ddd; text-align: left;">Plaka</th>
                       </tr>
                       ${data.teamsArray.map(t => `
                          <tr>
                             <td style="padding: 6px; border: 1px solid #ddd;">${t.name}</td>
                             <td style="padding: 6px; border: 1px solid #ddd;">${t.source || '-'}</td>
                             <td style="padding: 6px; border: 1px solid #ddd;">${t.callTime || '-'} / ${t.arriveTime || '-'}</td>
                             <td style="padding: 6px; border: 1px solid #ddd;">${t.plate || '-'}</td>
                          </tr>
                       `).join('')}
                     </table>
                   ` : ''}

                   <!-- İmzalar -->
                   <div style="margin-top: 50px; display: flex; justify-content: space-between; page-break-inside: avoid;">
                      <div style="width: 45%; text-align: center; border: 1px solid #ddd; padding: 15px; background: #fafafa;">
                         <h4 style="margin: 0 0 10px 0; color: #0a3360; font-size: 12px;">Raporu Düzenleyen Görevli</h4>
                         <p style="margin: 0; font-size: 12px; font-weight: bold;">${data.staffName || 'İsim Girilmedi'}</p>
                         <p style="margin: 0 0 10px 0; font-size: 10px; color: #666;">${JSON.parse(localStorage.getItem('kmo_active_user_data') || '{}').title || ''}</p>
                         ${data.staffSig ? `<img src="${data.staffSig}" style="height: 50px; max-width: 100%;" />` : '<div style="height:50px;"></div>'}
                      </div>
                      <div style="width: 45%; text-align: center; border: 1px solid #ddd; padding: 15px; background: #fafafa;">
                         <h4 style="margin: 0 0 10px 0; color: #0a3360; font-size: 12px;">Kazaya Karışan Kişi</h4>
                         <p style="margin: 0 0 10px 0; font-size: 12px;">${data.involvedName || 'İsim Girilmedi'}</p>
                         ${data.involvedSig ? `<img src="${data.involvedSig}" style="height: 50px; max-width: 100%;" />` : '<div style="height:50px;"></div>'}
                      </div>
                   </div>
                   
                   <div style="text-align: center; margin-top: 30px; font-size: 10px; color: #888; border-top: 1px solid #eee; padding-top: 10px;">
                      Kuzey Marmara Otoyolu Trafik Yönetim Sistemi tarafından elektronik olarak üretilmiştir.<br>
                      <span style="opacity: 0.7; font-size: 9px;">Rapor Düzenlenme Zamanı: ${data.reportCreationTime || data.date}</span>
                   </div>
               </div>
            </div>
         `;

         container.innerHTML = html;

         const opt = {
            margin:       0,
            filename:     `${data.id}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: window.innerWidth < 768 ? 1.2 : 2, useCORS: true },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
         };

         return html2pdf().set(opt).from(container.firstElementChild).save().then(() => {
            container.style.display = 'none';
            container.innerHTML = '';
            setTimeout(() => alert('📱 PDF Başarıyla Oluşturuldu.'), 500);
         });

     } catch(e) {
        console.error(e);
        alert('PDF oluşturulurken hata. (html2pdf yüklü değilse internet bağlantısını kontrol edin)');
     }
  },

  loadLocalReports() {
     const list = document.getElementById('localReportsList');
     const allReports = JSON.parse(localStorage.getItem('kmo-reports') || '[]');
     const currentUser = localStorage.getItem("kmo_active_user") || "";
     const isAdmin = currentUser.toUpperCase() === 'ADMIN';
     
     const myReports = isAdmin ? allReports : allReports.filter(r => r.author === currentUser);
     
     if(myReports.length === 0) {
        list.innerHTML = `<li class="empty-state">Size ait (Sicil: ${currentUser || 'Girilmedi'}) geçmiş tutanak bulunmuyor.</li>`;
        return;
     }
     
     list.innerHTML = '';
     myReports.forEach((r) => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${r.id}</strong><br><small>${r.date}</small> <br> Yol: <em>${r.roadSectionName || 'Belirtilmedi'}</em>`;
        li.onclick = () => this.openReportDetails(r.id);
        list.appendChild(li);
     });
  },

  openReportDetails(reportId) {
     const allReports = JSON.parse(localStorage.getItem('kmo-reports') || '[]');
     const r = allReports.find(x => x.id === reportId);
     if(!r) return;

     document.getElementById('viewReportContent').innerHTML = `
        <h4 class="report-detail-h4">Tutanak No</h4>
        <p class="report-detail-p" style="display:flex; justify-content:space-between">
           <span>${r.id}</span>
           <span style="color:#aaa; font-size:0.8rem;">Düz. Tarihi: ${r.date}</span>
        </p>
        <p class="report-detail-p">Raporu indirmek için Tekrar PDF Al butonuna basınız.</p>
     `;

     const currentUser = localStorage.getItem("kmo_active_user") || "";
     const isAdmin = currentUser.toUpperCase() === 'ADMIN';
     const btnEdit = document.getElementById('btnEditReport');
     if (r.author === currentUser || isAdmin) {
        btnEdit.style.display = 'block';
        btnEdit.onclick = () => { this.editReport(r); };
     } else {
        btnEdit.style.display = 'none';
     }

     document.getElementById('btnReprintPdf').onclick = () => this.generatePdfFromData(r);
     this.showScreen('viewReportScreen');
   },

   editReport(data) {
     this.startWizard();
     this.reportData = JSON.parse(JSON.stringify(data)); // Clone data

     // Step 1: Basic Info
     if(this.reportData.incidentDate) document.getElementById('incidentDate').value = this.reportData.incidentDate;
     if(this.reportData.incidentTime) document.getElementById('incidentTime').value = this.reportData.incidentTime;
     if(this.reportData.roadSectionName) document.getElementById('roadSectionName').value = this.reportData.roadSectionName;
     if(this.reportData.incidentKm) document.getElementById('incidentKm').value = this.reportData.incidentKm;
     if(this.reportData.kkNo) document.getElementById('kkNo').value = this.reportData.kkNo;

     const setRadio = (name, val) => {
        if(!val) return;
        document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
           if(r.value === val) r.checked = true;
           else if (name === 'accidentType' && val.startsWith('Diğer: ') && r.value === 'Diğer') {
               r.checked = true;
               document.getElementById('accidentTypeOther').value = val.replace('Diğer: ', '');
               document.getElementById('accidentTypeOther').classList.remove('hidden');
           }
        });
     };
     setRadio('direction', this.reportData.direction);
     setRadio('weather', this.reportData.weatherCondition);
     setRadio('road', this.reportData.roadCondition);
     setRadio('accidentType', this.reportData.accidentType);

     if(this.reportData.gps) document.getElementById('gpsCoord').innerText = `Enlem Boylam: ${this.reportData.gps}`;

     // Step 2: Vehicles
     if(this.reportData.vehicleCount) {
         document.getElementById('vehicleCount').value = this.reportData.vehicleCount;
         this.renderVehicleFields(this.reportData.vehicleCount);
         
         this.reportData.involvedVehicles.forEach((v, i) => {
             const idx = i + 1;
             if(document.getElementById(`vPlate_${idx}`)) document.getElementById(`vPlate_${idx}`).value = v.plate || '';
             if(document.getElementById(`vTrailerPlate_${idx}`)) document.getElementById(`vTrailerPlate_${idx}`).value = v.trailerPlate || '';
             
             if(v.isForeign) {
                 const fCheck = document.getElementById(`isForeign_${idx}`);
                 if(fCheck) { fCheck.checked = true; this.toggleForeignCountry(idx); }
                 if(document.getElementById(`countrySelect_${idx}`)) document.getElementById(`countrySelect_${idx}`).value = v.country || 'Türkiye';
             }

             const bSel = document.getElementById(`vBrandSelect_${idx}`);
             if(bSel) {
                 const opts = Array.from(bSel.options).map(o => o.value);
                 if(opts.includes(v.brand)) {
                     bSel.value = v.brand;
                 } else {
                     bSel.value = "Diğer";
                     const mInput = document.getElementById(`vBrandManual_${idx}`);
                     if(mInput) { mInput.value = v.brand; mInput.classList.remove('hidden'); }
                 }
             }

             if(document.getElementById(`vType_${idx}`)) document.getElementById(`vType_${idx}`).value = v.type || '';
             if(document.getElementById(`vPurpose_${idx}`)) document.getElementById(`vPurpose_${idx}`).value = v.purpose || '';
         });
     }

     // Step 3: General Description & Highway Damage Toggle
     if(this.reportData.statement) document.getElementById('driverStatement').value = this.reportData.statement;
     
     this.hasHighwayDamage = !!this.reportData.hasHighwayDamage;
     document.querySelectorAll(`input[name="highwayDamage"]`).forEach(r => {
         if(this.hasHighwayDamage && r.value === 'VAR') r.checked = true;
         if(!this.hasHighwayDamage && r.value === 'YOKTUR') r.checked = true;
     });

     // Step 4: Highway Damage Details
     if(this.hasHighwayDamage && this.reportData.damageData) {
         const d = this.reportData.damageData;
         const mapDmg = (id, val) => { if(document.getElementById(id) && val) document.getElementById(id).value = val; };
         
         mapDmg('dmg_H2W4_Avr', d.H2W4_Avr); mapDmg('dmg_H2W4_Ana', d.H2W4_Ana); mapDmg('dmg_H1W4', d.H1W4);
         mapDmg('dmg_H4bW4_Kopru', d.H4bW4_Kopru); mapDmg('dmg_H4bW5', d.H4bW5); mapDmg('dmg_H2W4_Kopru', d.H2W4_Kopru);
         mapDmg('dmg_Telcit', d.Telcit); mapDmg('dmg_BilgiLevha', d.BilgiLevha); mapDmg('dmg_StdLevha', d.StdLevha);
         mapDmg('dmg_Konstruksiyon', d.Konstruksiyon); mapDmg('dmg_IkazRomorku', d.IkazRomorku);
         mapDmg('dmg_TrafikIsaretAciklama', d.TrafikIsaretAciklama); mapDmg('dmg_Asinma', d.Asinma);
         mapDmg('dmg_Binder', d.Binder); mapDmg('dmg_YolCizgi', d.YolCizgi); mapDmg('dmg_OfsetTaramasi', d.OfsetTaramasi);
         mapDmg('dmg_StdOk', d.StdOk); mapDmg('dmg_StdCiftOk', d.StdCiftOk); mapDmg('dmg_Telefon', d.Telefon);
         mapDmg('dmg_GecisKapi', d.GecisKapi); mapDmg('dmg_KanalKapak', d.KanalKapak); mapDmg('dmg_YanginDolap', d.YanginDolap);
         mapDmg('dmg_YolButonu', d.YolButonu); mapDmg('dmg_TunelAciklama', d.TunelAciklama); mapDmg('dmg_DusumOlugu', d.DusumOlugu);
         mapDmg('dmg_Hendek', d.Hendek); mapDmg('dmg_Istinat', d.Istinat); mapDmg('dmg_Menhol', d.Menhol);
         mapDmg('dmg_Tretuvar', d.Tretuvar); mapDmg('dmg_Derz', d.Derz); mapDmg('dmg_Cim', d.Cim);
         mapDmg('dmg_Sev', d.Sev); mapDmg('dmg_Agac', d.Agac); mapDmg('dmg_Bitki', d.Bitki);
         mapDmg('dmg_PeyzajAciklama', d.PeyzajAciklama);

         document.getElementById('dikmeContainer').innerHTML = '';
         this.dikmeCount = 0;
         if(d.dikmeler && d.dikmeler.length > 0) {
             d.dikmeler.forEach(dikme => {
                 this.addDikmeRow();
                 document.getElementById(`dmg_DikmeAdet_${this.dikmeCount}`).value = dikme.adet || '';
                 document.getElementById(`dmg_DikmeBoyut_${this.dikmeCount}`).value = dikme.boyut || '';
             });
         } else if (d.Dikme) {
             this.addDikmeRow();
             document.getElementById(`dmg_DikmeAdet_1`).value = d.Dikme;
             document.getElementById(`dmg_DikmeBoyut_1`).value = d.DikmeBoyut || '';
         } else { this.addDikmeRow(); }

         document.getElementById('usedVehiclesContainer').innerHTML = '';
         this.usedVehiclesCount = 0;
         if(this.reportData.usedVehicles && this.reportData.usedVehicles.length > 0) {
             this.reportData.usedVehicles.forEach(uv => {
                 this.addUsedVehicleRow();
                 const idx = this.usedVehiclesCount;
                 document.getElementById(`uv_cinsi_${idx}`).value = uv.cinsi || '';
                 document.getElementById(`uv_plaka_${idx}`).value = uv.plaka || '';
                 document.getElementById(`uv_sure_${idx}`).value = uv.sure || '';
                 document.getElementById(`uv_mesafe_${idx}`).value = uv.mesafe || '';
                 document.getElementById(`uv_aciklama_${idx}`).value = uv.aciklama || '';
             });
         }

         document.getElementById('personnelContainer').innerHTML = '';
         this.personnelCount = 0;
         if(this.reportData.personnel && this.reportData.personnel.length > 0) {
             this.reportData.personnel.forEach(p => {
                 this.addPersonnelRow();
                 const idx = this.personnelCount;
                 document.getElementById(`p_muh_${idx}`).value = p.muh || '';
                 document.getElementById(`p_tek_${idx}`).value = p.tek || '';
                 document.getElementById(`p_usta_${idx}`).value = p.usta || '';
                 document.getElementById(`p_sofor_${idx}`).value = p.sofor || '';
                 document.getElementById(`p_isci_${idx}`).value = p.isci || '';
                 document.getElementById(`p_aciklama_${idx}`).value = p.aciklama || '';
             });
         }
     }

     // Step 5: Sketch
     if(this.reportData.sketchDataUrl) {
         const img = new Image();
         img.crossOrigin = "Anonymous";
         img.onload = () => { if(this.canvasCtx) this.canvasCtx.drawImage(img, 0, 0); };
         img.src = this.reportData.sketchDataUrl;
     }

     // Step 6: Photos
     if(this.reportData.photos && this.reportData.photos.length > 0) {
         const gallery = document.getElementById('photoGallery');
         gallery.innerHTML = '';
         this.reportData.photos.forEach(dataUrl => {
             const img = document.createElement('img'); img.src = dataUrl;
             img.style.width = '80px'; img.style.height = '60px'; img.style.objectFit = 'cover'; 
             img.style.borderRadius = '8px'; img.style.marginRight = '8px'; img.style.marginBottom = '8px';
             gallery.appendChild(img);
         });
     }

     // Step 7: Teams
     if(this.reportData.teamsArray && this.reportData.teamsArray.length > 0) {
         const teamsList = ["TRAFİK DEVRİYE", "BAKIM EKİBİ", "AMBULANS", "POLİS", "JANDARMA", "İTFAİYE", "ÇEKİCİ"];
         this.reportData.teamsArray.forEach(tData => {
             const idx = teamsList.indexOf(tData.name);
             if(idx > -1) {
                 if(tData.source && document.getElementById(`teamSource_${idx}`)) document.getElementById(`teamSource_${idx}`).value = tData.source;
                 if(tData.callTime) document.getElementById(`teamCall_${idx}`).value = tData.callTime;
                 if(tData.arriveTime) document.getElementById(`teamArrive_${idx}`).value = tData.arriveTime;
                 if(tData.plate) document.getElementById(`teamPlate_${idx}`).value = tData.plate;
                 if(tData.photo) {
                     this.teamPhotos[idx] = tData.photo;
                     document.getElementById(`teamPhotoCheck_${idx}`).innerText = "✅";
                 }
             }
         });
     }

     // Signatures
     if(this.reportData.staffName) document.getElementById('staffName').value = this.reportData.staffName;
     if(this.reportData.involvedName) document.getElementById('involvedName').value = this.reportData.involvedName;

     const loadSig = (id, dataUrl) => {
         if(dataUrl) {
             const img = new Image();
             img.crossOrigin = "Anonymous";
             img.onload = () => {
                 const canvas = document.getElementById(id);
                 if(canvas) {
                     canvas.getContext('2d').drawImage(img, 0, 0);
                     canvas.isModified = false;
                 }
             };
             img.src = dataUrl;
         }
     };
     loadSig('staffSignature', this.reportData.staffSig);
     loadSig('involvedSignature', this.reportData.involvedSig);

     this.showScreen('reportWizardScreen');
   },

  renderAdminPanel() {
      const list = JSON.parse(localStorage.getItem('kmo_personnel') || '[]');
      const tbody = document.getElementById('adminTable');
      if(!tbody) return;
      tbody.innerHTML = `
        <tr style="background: rgba(255,255,255,0.1);">
           <th style="padding: 8px; text-align: left; color: #ff9800;">Sicil</th>
           <th style="padding: 8px; text-align: left; color: #ff9800;">Ad Soyad</th>
           <th style="padding: 8px; text-align: left; color: #ff9800;">Görevi</th>
           <th style="padding: 8px; text-align: left; color: #ff9800;">Yetki</th>
           <th style="padding: 8px; text-align: left; color: #ff9800;">İşlem</th>
        </tr>
      ` + list.map(p => `
        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
           <td style="padding: 8px;">${p.sicil}</td>
           <td style="padding: 8px;">${p.name}</td>
           <td style="padding: 8px;">${p.title}</td>
           <td style="padding: 8px;">${p.role}</td>
           <td style="padding: 8px;">
               <button class="btn-ghost" style="padding: 4px 8px; font-size:0.8rem; color: #ff4d4f;" onclick="app.deletePersonnel('${p.sicil}')">Sil</button>
           </td>
        </tr>
      `).join('');
  },

  savePersonnel() {
      const sicil = document.getElementById('adminSicil').value.trim();
      const name = document.getElementById('adminName').value.trim();
      const title = document.getElementById('adminTitle').value.trim();
      const role = document.getElementById('adminRole').value;
      
      if(!sicil || !name || !title) return alert("Lütfen tüm alanları doldurun.");
      
      const list = JSON.parse(localStorage.getItem('kmo_personnel') || '[]');
      const existingIdx = list.findIndex(p => p.sicil === sicil);
      
      if(existingIdx >= 0) list[existingIdx] = {sicil, name, title, role};
      else list.push({sicil, name, title, role});
      
      localStorage.setItem('kmo_personnel', JSON.stringify(list));
      this.renderAdminPanel();
      alert("Personel kaydedildi!");
      document.getElementById('adminSicil').value = '';
      document.getElementById('adminName').value = '';
      document.getElementById('adminTitle').value = '';
  },

  deletePersonnel(sicil) {
      if(!confirm("Bu personeli silmek istediğinize emin misiniz?")) return;
      let list = JSON.parse(localStorage.getItem('kmo_personnel') || '[]');
      list = list.filter(p => p.sicil !== sicil);
      localStorage.setItem('kmo_personnel', JSON.stringify(list));
      this.renderAdminPanel();
  }
};

window.onload = () => app.init();
