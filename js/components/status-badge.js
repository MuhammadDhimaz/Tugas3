function createStatusBadgeComponent(template){
  return {
    template: template,
    props:{qty:Number,safety:Number},
    computed:{
      text(){ if(this.qty===0) return 'Kosong'; if(this.qty < this.safety) return 'Menipis'; return 'Aman'; },
      dotClass(){ if(this.qty===0) return 'status-empty'; if(this.qty < this.safety) return 'status-low'; return 'status-safe'; },
      textColor(){ if(this.qty===0) return 'red'; if(this.qty < this.safety) return 'orange'; return 'green'; }
    }
  };
}
