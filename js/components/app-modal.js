function createAppModalComponent(template){
  return {
    template: template,
    data(){ return {visible:false,title:'',body:'',resolve:null}; },
    methods:{
      show(title, body, cb){
        this.title = title; this.body = body; this.visible = true;
        this.resolve = cb;
      },
      confirm(){
        if(this.resolve) this.resolve();
        this.visible=false;
      },
      cancel(){ this.visible=false; }
    }
  };
}
