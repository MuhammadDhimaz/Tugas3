(function(){
  // load templates and bootstrap app
  Promise.all([
    loadText('templates/stock-table.html'),
    loadText('templates/do-tracking.html'),
    loadText('templates/order-form.html'),
    loadText('templates/status-badge.html'),
    loadText('templates/app-modal.html'),
    fetch('data/dataBahanAjar.json').then(r=>r.json())
  ]).then(([tplStock, tplDo, tplOrder, tplStatus, tplModal, jsonData])=>{
    // register components using factory functions
    Vue.component('ba-stock-table', createStockTableComponent(tplStock));
    Vue.component('do-tracking', createDoTrackingComponent(tplDo));
    Vue.component('order-form', createOrderFormComponent(tplOrder));
    Vue.component('status-badge', createStatusBadgeComponent(tplStatus));
    Vue.component('app-modal', createAppModalComponent(tplModal));

    // create and mount root
    new Vue({
      el:'#app',
      data:{ tab:'stok', data: jsonData || {stok:[], upbjjList:[], kategoriList:[], paket:[], pengirimanList:[], tracking:[] } },
      mounted(){
        // attach modal reference accessible by components via $root.$refs.modal
      }
    });
  }).catch(err=>{
    document.body.innerHTML = '<pre style="white-space:pre-wrap;color:red">Error loading app: ' + err.toString() + '</pre>';
    console.error(err);
  });
})();
