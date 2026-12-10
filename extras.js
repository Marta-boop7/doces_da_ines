/* Galeria (filtros e ampliação) */
(function(){
var tabs=document.querySelectorAll('.gtabs button'),items=document.querySelectorAll('.gitem'),lb=document.getElementById('lightbox');
tabs.forEach(function(t){t.addEventListener('click',function(){tabs.forEach(function(x){x.classList.remove('on')});t.classList.add('on');var f=t.dataset.f;items.forEach(function(i){i.hidden=!(f==='todos'||i.dataset.cat===f)})})});
items.forEach(function(i){i.addEventListener('click',function(){var im=i.querySelector('img');lb.querySelector('img').src=im.src;lb.querySelector('img').alt=im.alt;lb.hidden=false})});
lb.addEventListener('click',function(){lb.hidden=true});document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true});
})();

/* Depoimentos (Firebase Firestore). Preencha projectId e apiKey: veja DEPOIMENTOS-LEIA-ME.txt */
(function(){
var CFG={projectId:'',apiKey:''};
var ok=!!(CFG.projectId&&CFG.apiKey);
var base='https://firestore.googleapis.com/v1/projects/'+CFG.projectId+'/databases/(default)/documents';
var lista=document.getElementById('dlista'),form=document.getElementById('dform'),st=document.getElementById('dstatus'),nota=5;
document.querySelectorAll('.stars button').forEach(function(b){b.addEventListener('click',function(){nota=+b.dataset.n;document.querySelectorAll('.stars button').forEach(function(x){x.classList.toggle('on',+x.dataset.n<=nota)})})});
document.querySelectorAll('.stars button').forEach(function(x){x.classList.toggle('on',+x.dataset.n<=nota)});
function esc(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
function render(docs){
 if(!docs.length)return;
 docs.sort(function(a,b){return (b.data||'').localeCompare(a.data||'')});
 lista.innerHTML=docs.map(function(d){return '<div class="dcard"><div class="ds">'+'★'.repeat(d.nota)+'<span style="color:#d9ccc5">'+'★'.repeat(5-d.nota)+'</span></div><q>'+esc(d.texto)+'</q><b>'+esc(d.nome)+'</b></div>'}).join('');
}
function carregar(){
 if(!ok)return;
 fetch(base+':runQuery?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'depoimentos'}],where:{fieldFilter:{field:{fieldPath:'aprovado'},op:'EQUAL',value:{booleanValue:true}}},limit:50}})})
 .then(function(r){return r.json()}).then(function(rows){
  var docs=(rows||[]).filter(function(r){return r.document}).map(function(r){var f=r.document.fields||{};return {nome:(f.nome||{}).stringValue||'',texto:(f.texto||{}).stringValue||'',nota:+((f.nota||{}).integerValue||5),data:(f.data||{}).timestampValue||''}});
  render(docs)}).catch(function(){});
}
form.addEventListener('submit',function(e){
 e.preventDefault();
 var nome=document.getElementById('dnome').value.trim(),texto=document.getElementById('dtexto').value.trim();
 if(document.getElementById('dsite').value)return;
 if(nome.length<2||texto.length<5){st.textContent='Preencha o seu nome e escreva o depoimento.';return}
 if(!ok){st.textContent='Os depoimentos ainda não estão disponíveis. Tente mais tarde.';return}
 try{var t=+localStorage.getItem('dult')||0;if(Date.now()-t<60000){st.textContent='Aguarde um minuto antes de enviar outro depoimento.';return}}catch(x){}
 st.textContent='A enviar...';
 fetch(base+'/depoimentos?key='+CFG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{nome:{stringValue:nome},texto:{stringValue:texto},nota:{integerValue:String(nota)},aprovado:{booleanValue:false},data:{timestampValue:new Date().toISOString()}}})})
 .then(function(r){if(!r.ok)throw 0;try{localStorage.setItem('dult',Date.now())}catch(x){}form.reset();nota=5;document.querySelectorAll('.stars button').forEach(function(x){x.classList.toggle('on',+x.dataset.n<=nota)});st.textContent='Obrigado! O seu depoimento foi recebido e vai aparecer aqui depois de aprovado.'})
 .catch(function(){st.textContent='Não foi possível enviar agora. Tente novamente mais tarde.'});
});
carregar();
})();
