(() => {
  "use strict";
  const cfg=window.VENDFLOW_CONFIG||{}, notice=document.getElementById("notice"), dashboard=document.getElementById("dashboard");
  const el=id=>document.getElementById(id);
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase){notice.textContent="The research dashboard is not configured. Check the public Supabase settings and connection.";return}
  let db;
  try { db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey); }
  catch (_) {notice.textContent="The research dashboard could not connect. Check the Supabase configuration.";return}
  let records=[], filtered=[];
  const watDate=value=>{
    const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Lagos",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date(value));
    const part=type=>parts.find(p=>p.type===type)?.value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  };
  const watTime=value=>value?new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Lagos",dateStyle:"medium",timeStyle:"short"}).format(new Date(value)):"—";
  const arr=(row,key)=>Array.isArray(row[key])?row[key]:[];
  const percent=(n,total)=>total?`${Math.round(n/total*100)}%`:"—";
  function populateOptions(id,values){
    const select=el(id),first=select.options[0].outerHTML;
    select.innerHTML=first+[...new Set(values.filter(Boolean))].sort().map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");
  }
  function counts(key,multiple){
    const result=new Map();
    filtered.forEach(row=>(multiple?arr(row,key):[row[key]]).filter(Boolean).forEach(value=>result.set(value,(result.get(value)||0)+1)));
    return [...result.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  }
  function summary(id,key,multiple){
    const values=counts(key,multiple);
    el(id).innerHTML=values.length?values.map(([name,n])=>`<p><span>${esc(name)}</span><strong>${n} of ${filtered.length}</strong></p>`).join(""):"No matching responses.";
  }
  function compare(){
    const key=el("compare").value,groups=new Map();
    filtered.forEach(row=>arr(row,key).forEach(name=>{const group=groups.get(name)||[];group.push(row);groups.set(name,group)}));
    el("comparisons").innerHTML=[...groups.entries()].sort((a,b)=>b[1].length-a[1].length).map(([name,rows])=>{
      const very=rows.filter(r=>r.product_interest==="Very useful").length,some=rows.filter(r=>r.product_interest==="Somewhat useful").length;
      return `<tr><td>${esc(name)}</td><td>${rows.length}</td><td>${very} of ${rows.length}</td><td>${some} of ${rows.length}</td><td>${rows.length-very-some} of ${rows.length}</td></tr>`;
    }).join("")||'<tr><td colspan="5">No matching responses.</td></tr>';
  }
  function applyFilters(){
    const term=el("search").value.trim().toLowerCase(),cat=el("category").value,channel=el("channel").value,interest=el("product").value,from=el("from").value,to=el("to").value;
    filtered=records.filter(row=>{
      const hay=[row.selling_duration,row.business_type,row.order_tracking_method,row.most_impactful_challenge,row.biggest_challenge,row.concerns,row.product_interest,row.willingness_to_pay,...arr(row,"business_category"),...arr(row,"sales_channels"),...arr(row,"business_challenges"),...arr(row,"desired_features"),...Object.values(row.other_answers||{})].join(" ").toLowerCase();
      const date=watDate(row.created_at);
      return (!term||hay.includes(term))&&(!cat||arr(row,"business_category").includes(cat))&&(!channel||arr(row,"sales_channels").includes(channel))&&(!interest||row.product_interest===interest)&&(!from||date>=from)&&(!to||date<=to);
    });
    el("matching").textContent=`${filtered.length} matching of ${records.length} loaded responses. Breakdowns and exports use this filtered set.`;
    el("rows").innerHTML=filtered.map((row,i)=>`<tr><td>${esc(watTime(row.created_at))}</td><td>${esc(arr(row,"business_category").join(", "))}</td><td>${esc(arr(row,"sales_channels").join(", "))}</td><td>${esc(row.product_interest||"—")}</td><td>${esc(row.willingness_to_pay||"—")}</td><td><button class="table-link" data-detail="${i}">View</button></td></tr>`).join("");
    el("empty").hidden=filtered.length>0;
    el("rows").querySelectorAll("[data-detail]").forEach(button=>button.addEventListener("click",()=>showDetail(filtered[Number(button.dataset.detail)])));
    const n=filtered.length,very=filtered.filter(r=>r.product_interest==="Very useful").length,pay=filtered.filter(r=>["Yes","Maybe"].includes(r.willingness_to_pay)).length;
    el("interest").textContent=`${very} of ${n} (${percent(very,n)})`;
    el("pay").textContent=`${pay} of ${n} (${percent(pay,n)})`;
    [["categories","business_category",true],["channels","sales_channels",true],["challenges","business_challenges",true],["features","desired_features",true],["interests","product_interest",false],["willingness","willingness_to_pay",false]].forEach(([id,key,multiple])=>summary(id,key,multiple));
    compare();
  }
  function showDetail(row){
    const fields=[["Submitted (WAT)",watTime(row.created_at)],["Products",arr(row,"business_category").join(", ")],["Customer channels",arr(row,"sales_channels").join(", ")],["Selling duration",row.selling_duration],["Business type",row.business_type],["Order method",arr(row,"order_method").join(", ")],["Product display",arr(row,"product_display_method").join(", ")],["Order tracking",row.order_tracking_method],["Payment tracking",arr(row,"payment_tracking_method").join(", ")],["Availability",arr(row,"availability_method").join(", ")],["Challenges",arr(row,"business_challenges").join(", ")],["Most impactful challenge",row.most_impactful_challenge],["Challenge detail",row.biggest_challenge],["Product interest",row.product_interest],["Desired features",arr(row,"desired_features").join(", ")],["Concerns",row.concerns],["Subscription",row.willingness_to_pay],["Expected monthly price",row.expected_monthly_price],...Object.entries(row.other_answers||{}).map(([key,value])=>[`Other: ${key.replaceAll("_"," ")}`,value])];
    const dialog=el("detail-dialog");
    dialog.innerHTML=`<div class="admin-head"><h2 id="detail-title">Response details</h2><button class="button secondary" id="close-detail">Close</button></div>${fields.map(([label,value])=>`<div class="review-row"><span class="label">${esc(label)}</span><span class="value">${esc(value||"—")}</span></div>`).join("")}<section class="contact-separation"><h3>Optional follow-up</h3>${row.contact_consent?'<button class="edit-link" id="show-contact">Show consented contact details</button><div id="contact-reveal" hidden></div>':"<p class=\"note\">No follow-up consent recorded.</p>"}</section>`;
    el("close-detail").onclick=()=>dialog.close();
    if(row.contact_consent)el("show-contact").onclick=()=>{el("contact-reveal").hidden=false;el("contact-reveal").innerHTML=[["Name",row.contact_name],["Business name",row.business_name],["Contact",row.contact_details]].map(([label,value])=>`<div class="review-row"><span class="label">${esc(label)}</span><span class="value">${esc(value||"—")}</span></div>`).join("");el("show-contact").hidden=true};
    dialog.showModal();
  }
  function exportCsv(includeContact){
    const cols=["created_at","business_category","sales_channels","selling_duration","business_type","order_method","product_display_method","order_tracking_method","payment_tracking_method","availability_method","business_challenges","most_impactful_challenge","biggest_challenge","other_answers","product_interest","desired_features","concerns","willingness_to_pay","expected_monthly_price",...(includeContact?["contact_name","business_name","contact_details","contact_consent"]:[])];
    const quote=value=>{let s=Array.isArray(value)?value.join("; "):value&&typeof value==="object"?JSON.stringify(value):String(value??"");if(/^\s*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
    const csv=[cols.join(","),...filtered.map(row=>cols.map(key=>quote(row[key])).join(","))].join("\r\n");
    const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");
    a.href=url;a.download=includeContact?"vendflow-with-contact.csv":"vendflow-research.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function init(){
    try {
      const {data:{session}}=await db.auth.getSession();
      if(!session){location.href="login.html";return}
      const {data:allowed,error:authError}=await db.rpc("is_research_admin");
      if(authError||!allowed){await db.auth.signOut();location.href="login.html";return}
      const {data,error,count}=await db.from("vendor_research_responses").select("*",{count:"exact"}).order("created_at",{ascending:false}).limit(1000);
      if(error)throw error;
      records=data||[];
      el("total").textContent=count??records.length;
      const today=watDate(Date.now()),start=new Date(`${today}T00:00:00+01:00`),end=new Date(start.getTime()+86400000);
      const todayResult=await db.from("vendor_research_responses").select("id",{count:"exact",head:true}).gte("created_at",start.toISOString()).lt("created_at",end.toISOString());
      el("today").textContent=todayResult.error?"Unavailable":todayResult.count??0;
      el("scope").textContent=`Loaded ${records.length} of ${count??records.length} total responses (most recent first, up to 1,000). Filters, interest and willingness cards, breakdowns and exports apply only to loaded responses.`;
      populateOptions("category",records.flatMap(r=>arr(r,"business_category")));
      populateOptions("channel",records.flatMap(r=>arr(r,"sales_channels")));
      populateOptions("product",records.map(r=>r.product_interest));
      ["search","category","channel","product","from","to","compare"].forEach(id=>el(id).addEventListener("input",applyFilters));
      el("export").onclick=()=>exportCsv(false);el("export-contact").onclick=()=>exportCsv(true);
      notice.hidden=true;dashboard.hidden=false;applyFilters();
    } catch (_) {notice.textContent="We couldn't load secure research data. Check your connection or sign in again.";}
  }
  el("logout").onclick=async()=>{await db.auth.signOut();location.href="login.html"};
  db.auth.onAuthStateChange((_event,session)=>{if(!session)location.href="login.html"});
  init();
})();
