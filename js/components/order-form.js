function createOrderFormComponent(template){
  return {
    template: template,
    props:{paketList:Array},
    data(){ return { selected:'' }; },
    computed:{
      selectedPaket(){
        if(!this.selected) return null;
        return this.paketList.find(p => p.kode === this.selected);
      }
    },
    methods:{ 
      formatCurrency(v){ 
        return 'Rp ' + Number(v||0).toLocaleString('id-ID'); 
      } 
    }
  };
}
