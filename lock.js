// Screen lock only: this keeps casual visitors out. It is not real security,
// because every file in a static site (and a public repo) can still be read.
(function(){
  const HASH="f0e3bd92f157f9b73ede82834286e7cea4044134b39d92ac3ee7e56392194241",KEY="protos-unlocked";
  let open=false;
  try{open=sessionStorage.getItem(KEY)==="1"}catch{}
  async function tryCode(code){
    const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code));
    const hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
    if(hex!==HASH)return false;
    open=true;try{sessionStorage.setItem(KEY,"1")}catch{}
    return true;
  }
  function lock(){open=false;try{sessionStorage.removeItem(KEY)}catch{}}
  // Builds a passcode form; calls done() after a correct entry.
  function form(done){
    const f=document.createElement("form");
    f.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0";
    f.innerHTML='<input type="password" inputmode="numeric" autocomplete="off" aria-label="Passcode" placeholder="Passcode" style="flex:1;min-width:140px;padding:10px;border-radius:10px;border:1px solid #888;font:inherit"><button style="padding:10px 16px;border-radius:10px;border:1px solid #888;font:inherit">Unlock</button><span role="alert" style="width:100%"></span>';
    f.onsubmit=async e=>{
      e.preventDefault();
      const i=f.querySelector("input");
      if(await tryCode(i.value))done();
      else{f.querySelector("span").textContent="Wrong passcode.";i.value=""}
    };
    return f;
  }
  window.Lock={get open(){return open},lock,form};

  // Pages with <html data-protected> stay hidden until unlocked.
  const root=document.documentElement;
  if(root.hasAttribute("data-protected")){
    if(open)root.removeAttribute("data-protected");
    else addEventListener("DOMContentLoaded",()=>{
      const box=document.createElement("div");
      box.id="gate";box.style.cssText="max-width:360px;margin:60px auto;padding:0 16px";
      const back=document.createElement("a");back.href="../../index.html";back.textContent="← All prototypes";
      const h=document.createElement("h2");h.textContent="🔒 Locked prototype";
      box.append(back,h,form(()=>{box.remove();root.removeAttribute("data-protected")}));
      document.body.prepend(box);
    });
  }
})();
