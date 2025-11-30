function createStockTableComponent(template){
  return {
    template: template,
    props: {
      data: {type:Array, default: ()=>[]},
      upbjjList: Array,
      kategoriList: Array
    },
    data(){ return {
      filters:{upbjj:'', kategori:'', stockFlag:'', keyword:''},
      sortKey:'',
      formVisible:false,
      form:{kode:'',judul:'',kategori:'MK Wajib',upbjj:'',lokasiRak:'',harga:0,qty:0,safety:0,catatanHTML:''},
      editIndex:-1,
      editKode:'', // store kode of item being edited to find original index
      tooltip:{html:'',x:0,y:0,visible:false}
    }},
    computed:{
      // Filtered and sorted data - no recompute needed, Vue handles caching
      displayed(){
        let arr = this.data.slice();
        if(this.filters.keyword){
          const kw = this.filters.keyword.toLowerCase();
          arr = arr.filter(x=>
            (x.kode && x.kode.toLowerCase().includes(kw)) ||
            (x.judul && x.judul.toLowerCase().includes(kw)) ||
            (x.upbjj && x.upbjj.toLowerCase().includes(kw))
          );
        }
        if(this.filters.upbjj) arr = arr.filter(x=>x.upbjj===this.filters.upbjj);
        if(this.filters.kategori) arr = arr.filter(x=>x.kategori===this.filters.kategori);
        if(this.filters.stockFlag==='below') arr = arr.filter(x=>x.qty < x.safety && x.qty > 0);
        if(this.filters.stockFlag==='zero') arr = arr.filter(x=>x.qty===0);
        if(this.sortKey){
          arr.sort((a,b)=>{
            if(this.sortKey==='judul') return a.judul.localeCompare(b.judul);
            return a[this.sortKey] - b[this.sortKey];
          });
        }
        return arr;
      },
      // Dependent filter: kategori only shows when upbjj is selected
      kategoriListForUpbjj(){
        if(!this.filters.upbjj) return [];
        // Get unique categories for selected upbjj
        const categories = this.data
          .filter(x => x.upbjj === this.filters.upbjj)
          .map(x => x.kategori);
        return [...new Set(categories)];
      },
      summaryStats(){
        const totalItems = this.data.length;
        const totalQty = this.data.reduce((sum,item)=>sum + (Number(item.qty)||0),0);
        const totalValue = this.data.reduce((sum,item)=>sum + ((Number(item.qty)||0) * (Number(item.harga)||0)),0);
        const belowSafety = this.data.filter(item=>item.qty < item.safety && item.qty > 0).length;
        const zeroStock = this.data.filter(item=>item.qty===0).length;
        return {totalItems,totalQty,totalValue,belowSafety,zeroStock};
      },
      summaryCards(){
        const stats = this.summaryStats;
        return [
          {label:'Total Judul', value: stats.totalItems + ' judul', sub:'katalog aktif', icon:'📚', accent:'accent-blue'},
          {label:'Total Stok', value: this.formatQty(stats.totalQty), sub:'unit tersedia', icon:'🧱', accent:'accent-green'},
          {label:'Nilai Persediaan', value: this.formatCurrency(stats.totalValue), sub:'estimasi rupiah', icon:'💰', accent:'accent-purple'},
          {label:'Butuh Perhatian', value: stats.belowSafety + ' menipis', sub: stats.zeroStock + ' kosong', icon:'⚠️', accent:'accent-orange'}
        ];
      },
      activeFilters(){
        const chips = [];
        if(this.filters.upbjj) chips.push({label:'UT: ' + this.filters.upbjj, type:'upbjj'});
        if(this.filters.kategori) chips.push({label:'Kategori: ' + this.filters.kategori, type:'kategori'});
        if(this.filters.stockFlag==='below') chips.push({label:'Stok < Safety', type:'stockFlag'});
        if(this.filters.stockFlag==='zero') chips.push({label:'Stok = 0', type:'stockFlag'});
        if(this.filters.keyword) chips.push({label:'Cari: ' + this.filters.keyword, type:'keyword'});
        return chips;
      }
    },
    methods:{
      formatCurrency(v){ 
        if(!v && v!==0) return '-'; 
        return 'Rp ' + Number(v).toLocaleString('id-ID'); 
      },
      formatNumber(v){
        return Number(v||0).toLocaleString('id-ID');
      },
      formatQty(v){ 
        return (v || 0) + ' buah'; 
      },
      resetFilters(){ 
        this.filters = {upbjj:'',kategori:'',stockFlag:'', keyword:''}; 
        this.sortKey=''; 
      },
      clearFilter(key){
        if(key==='upbjj') this.filters.upbjj='';
        if(key==='kategori') this.filters.kategori='';
        if(key==='stockFlag') this.filters.stockFlag='';
        if(key==='keyword') this.filters.keyword='';
      },
      showAddForm(){ 
        this.formVisible=true; 
        this.editIndex=-1; 
        this.editKode='';
        this.form={
          kode:'',
          judul:'',
          kategori:this.kategoriList[0]||'MK Wajib',
          upbjj:this.upbjjList[0]||'',
          lokasiRak:'',
          harga:0,
          qty:0,
          safety:0,
          catatanHTML:''
        }; 
      },
      cancelForm(){ 
        this.formVisible=false; 
        this.editIndex=-1;
        this.editKode='';
      },
      saveForm(){
        // Validation
        if(!this.form.kode || !this.form.judul) {
          alert('Kode & judul wajib diisi');
          return;
        }
        if(this.form.harga < 0 || this.form.qty < 0 || this.form.safety < 0) {
          alert('Harga, Qty, dan Safety tidak boleh negatif');
          return;
        }
        
        // Find original index if editing
        if(this.editKode) {
          const origIdx = this.data.findIndex(x => x.kode === this.editKode);
          if(origIdx >= 0) {
            this.$set(this.data, origIdx, Object.assign({}, this.form));
          }
        } else {
          // Check if kode already exists
          if(this.data.find(x => x.kode === this.form.kode)) {
            alert('Kode sudah ada');
            return;
          }
          this.data.push(Object.assign({}, this.form));
        }
        this.formVisible=false;
        this.editIndex=-1;
        this.editKode='';
      },
      editItem(item){
        // Find original index in data array
        const origIdx = this.data.findIndex(x => x.kode === item.kode);
        if(origIdx >= 0) {
          this.editIndex = origIdx;
          this.editKode = item.kode;
          this.form = Object.assign({}, this.data[origIdx]);
          this.formVisible = true;
        }
      },
      confirmDelete(item){
        // Find original index
        const origIdx = this.data.findIndex(x => x.kode === item.kode);
        if(origIdx < 0) return;
        
        // Use modal for confirmation
        this.$root.$refs.modal.show(
          'Konfirmasi Hapus',
          'Yakin ingin menghapus item: ' + item.judul + ' (' + item.kode + ')?', 
          ()=>{
            this.data.splice(origIdx, 1);
          }
        );
      },
      showNote(evt, html){
        if(!html) return;
        this.tooltip.html = html;
        this.tooltip.x = evt.clientX + 12;
        this.tooltip.y = evt.clientY + 12;
        this.tooltip.visible = true;
      },
      hideNote(){ 
        this.tooltip.html=''; 
        this.tooltip.visible = false;
      },
      handleEnterKey(evt){
        if(evt.key === 'Enter') {
          this.saveForm();
        }
      }
    },
    watch:{
      // Watcher 1: Monitor upbjj filter change
      'filters.upbjj'(newVal, oldVal){
        // Reset kategori when upbjj changes
        if(newVal !== oldVal) {
          this.filters.kategori = '';
        }
      },
      // Watcher 2: Monitor stockFlag filter change
      'filters.stockFlag'(newVal){
        // Could add logging or side effects here
        if(newVal) {
          // Filter active
        }
      }
    }
  };
}
