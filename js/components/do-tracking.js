function createDoTrackingComponent(template){
  return {
    template: template,
    props:{
      tracking:{type:Array, default: ()=>[]},
      paketList:Array,
      pengirimanList:Array,
      upbjjList:Array
    },
    data(){ return {
      q:'',
      addVisible:false,
      form:{
        nim:'',
        nama:'',
        ekspedisi:(this.pengirimanList&&this.pengirimanList[0]&&this.pengirimanList[0].kode)||'',
        paket:'',
        tanggalKirim:''
      },
      newProgress:{}
    }},
    computed:{
      // Normalize tracking data structure (array of objects with DO numbers as keys)
      normalizedTracking(){
        const result = [];
        this.tracking.forEach(item => {
          Object.keys(item).forEach(doNumber => {
            const doData = item[doNumber];
            result.push({
              no: doNumber,
              nim: doData.nim || '',
              nama: doData.nama || '',
              status: doData.status || 'Dalam Perjalanan',
              ekspedisi: doData.ekspedisi || '',
              tanggalKirim: doData.tanggalKirim || '',
              paket: doData.paket || '',
              total: doData.total || 0,
              perjalanan: doData.perjalanan || []
            });
          });
        });
        return result;
      },
      filtered(){
        if(!this.q) return this.normalizedTracking;
        const q = this.q.toLowerCase().trim();
        return this.normalizedTracking.filter(item => 
          (item.no && item.no.toLowerCase().includes(q)) || 
          (item.nim && item.nim.toLowerCase().includes(q))
        );
      },
      selectedPaket(){
        if(!this.form.paket) return null;
        return this.paketList.find(p => p.kode === this.form.paket);
      }
    },
    methods:{
      doSearch(){ 
        // Search is handled by computed filtered property
        // This method can be called on Enter key
      },
      clearSearch(){ 
        this.q=''; 
      },
      formatDate(d){
        if(!d) return '-';
        try{
          // Handle both date string and Date object
          const dt = typeof d === 'string' ? new Date(d + 'T00:00:00') : new Date(d);
          if(isNaN(dt.getTime())) return d;
          
          const months = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
          ];
          const day = dt.getDate();
          const month = months[dt.getMonth()];
          const year = dt.getFullYear();
          return `${day} ${month} ${year}`;
        }catch(e){ 
          return d; 
        }
      },
      formatCurrency(v){ 
        return 'Rp ' + Number(v||0).toLocaleString('id-ID'); 
      },
      formatDateTime(dt){
        if(!dt) return '-';
        try{
          const d = new Date(dt);
          if(isNaN(d.getTime())) return dt;
          return d.toLocaleString('id-ID', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
        }catch(e){
          return dt;
        }
      },
      showAdd(){ 
        this.addVisible=true; 
        this.form={
          nim:'',
          nama:'',
          ekspedisi:(this.pengirimanList&&this.pengirimanList[0]&&this.pengirimanList[0].kode)||'',
          paket:'',
          tanggalKirim:this.getDefaultDate()
        }; 
      },
      getDefaultDate(){
        const today = new Date();
        return today.toISOString().slice(0,10);
      },
      generateDONumber(){
        const year = new Date().getFullYear();
        // Find max sequence number from existing tracking
        let maxSeq = 0;
        this.normalizedTracking.forEach(item => {
          const match = item.no.match(/DO(\d{4})-(\d+)/);
          if(match && parseInt(match[1]) === year) {
            const seq = parseInt(match[2]);
            if(seq > maxSeq) maxSeq = seq;
          }
        });
        const nextSeq = maxSeq + 1;
        return `DO${year}-${String(nextSeq).padStart(3,'0')}`;
      },
      createDO(){
        // Validation
        if(!this.form.nim || !this.form.nama) {
          alert('NIM dan Nama wajib diisi');
          return;
        }
        if(!this.form.paket) {
          alert('Paket wajib dipilih');
          return;
        }
        if(!this.form.ekspedisi) {
          alert('Ekspedisi wajib dipilih');
          return;
        }
        
        const doNumber = this.generateDONumber();
        const paket = this.paketList.find(p=>p.kode===this.form.paket);
        const total = paket ? paket.harga : 0;
        const ekspedisiName = this.pengirimanList.find(p => p.kode === this.form.ekspedisi)?.nama || this.form.ekspedisi;
        
        // Format tanggal kirim
        let tanggalKirim = this.form.tanggalKirim;
        if(!tanggalKirim) {
          tanggalKirim = this.getDefaultDate();
        }
        
        // Create new tracking entry in the expected format
        const newItem = {};
        newItem[doNumber] = {
          nim: this.form.nim,
          nama: this.form.nama,
          status: 'Dalam Perjalanan',
          ekspedisi: ekspedisiName,
          tanggalKirim: tanggalKirim,
          paket: this.form.paket,
          total: total,
          perjalanan: [{
            waktu: new Date().toLocaleString('id-ID'),
            keterangan: 'Penerimaan di Loket'
          }]
        };
        
        this.tracking.push(newItem);
        this.addVisible=false;
        this.form = {
          nim:'',
          nama:'',
          ekspedisi:(this.pengirimanList&&this.pengirimanList[0]&&this.pengirimanList[0].kode)||'',
          paket:'',
          tanggalKirim:this.getDefaultDate()
        };
      },
      addProgress(item){
        const idx = this.normalizedTracking.findIndex(x => x.no === item.no);
        if(idx < 0) return;
        
        const text = this.newProgress[item.no];
        if(!text || !text.trim()) return;
        
        // Find the original tracking entry and update it
        const trackingIdx = this.tracking.findIndex(t => {
          return Object.keys(t).some(key => key === item.no);
        });
        
        if(trackingIdx >= 0) {
          const doKey = Object.keys(this.tracking[trackingIdx])[0];
          if(!this.tracking[trackingIdx][doKey].perjalanan) {
            this.$set(this.tracking[trackingIdx][doKey], 'perjalanan', []);
          }
          this.tracking[trackingIdx][doKey].perjalanan.push({
            waktu: new Date().toLocaleString('id-ID'),
            keterangan: text.trim()
          });
          this.newProgress[item.no] = '';
        }
      },
      handleEnterSearch(evt){
        if(evt.key === 'Enter') {
          this.doSearch();
        } else if(evt.key === 'Escape') {
          this.clearSearch();
        }
      },
      statusVariant(status){
        const text = (status || '').toLowerCase();
        if(text.includes('selesai') || text.includes('diterima') || text.includes('tiba')) return 'safe';
        if(text.includes('terlambat') || text.includes('gagal') || text.includes('pending')) return 'danger';
        return 'warn';
      },
      ekspedisiIcon(name){
        const text = (name || '').toLowerCase();
        if(text.includes('ekspres') || text.includes('express')) return '⚡';
        return '🚚';
      }
    },
    watch:{
      // Watcher 1: Monitor search query
      'q'(newVal, oldVal){
        // Could add logging or analytics here
        if(newVal !== oldVal && newVal.trim()) {
          // Search active
        }
      },
      // Watcher 2: Monitor paket selection
      'form.paket'(newVal){
        // When paket changes, could trigger other updates
        if(newVal) {
          // Paket selected
        }
      }
    }
  };
}
