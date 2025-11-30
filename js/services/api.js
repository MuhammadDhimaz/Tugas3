// simple helper to load template files (templates are in /templates/*.html)
function loadText(path){
  return fetch(path).then(r=>{
    if(!r.ok) throw new Error('failed to load ' + path);
    return r.text();
  });
}
