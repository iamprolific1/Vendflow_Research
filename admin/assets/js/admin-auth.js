(() => {
  const cfg=window.VENDFLOW_CONFIG||{},msg=document.getElementById("message"),form=document.getElementById("login-form");
  const show=text=>{msg.hidden=false;msg.textContent=text};
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase){show("Admin sign-in is not configured or could not load.");return}
  let db;
  try{db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey)}catch(_){show("Admin sign-in could not connect. Check the configuration.");return}
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=form.querySelector("button[type=submit]");button.disabled=true;button.setAttribute("aria-busy","true");button.innerHTML='<span class="loading-indicator loading-indicator--button"><span class="loading-spinner" aria-hidden="true"></span><span>Signing in…</span></span>';msg.hidden=true;
    try{
      const {error}=await db.auth.signInWithPassword({email:document.getElementById("email").value,password:document.getElementById("password").value});
      if(error){show("We couldn't sign you in. Check your details and connection.");return}
      const {data:allowed,error:authError}=await db.rpc("is_research_admin");
      if(authError||!allowed){await db.auth.signOut();show("This account is not authorized to access research data.");return}
      location.href="index.html";
    }catch(_){show("We couldn't connect. Please try signing in again.")}
    finally{button.disabled=false;button.removeAttribute("aria-busy");button.textContent="Sign in"}
  });
})();
