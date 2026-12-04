/* Project Human Override: comparison build. No live payment links are configured. */
const CONFIG={
  contributionLinks:{"10":"","25":"","50":"","100":"","other":""},
  contributionFallbackUrl:""
};
const year=document.getElementById('year');if(year)year.textContent=String(new Date().getFullYear());
const menuBtn=document.getElementById('menuBtn');const navLinks=document.getElementById('navLinks');
if(menuBtn&&navLinks){const close=()=>{navLinks.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.setAttribute('aria-label','Open navigation')};menuBtn.addEventListener('click',()=>{let opened=navLinks.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(opened));menuBtn.setAttribute('aria-label',opened?'Close navigation':'Open navigation')});navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});}
const progress=document.getElementById('progress');const updateProgress=()=>{if(!progress)return;const d=document.documentElement;let max=d.scrollHeight-d.clientHeight;progress.style.width=(max>0?100*d.scrollTop/max:0)+'%'};window.addEventListener('scroll',updateProgress,{passive:true});window.addEventListener('resize',updateProgress,{passive:true});updateProgress();
const signupForm=document.getElementById('signupForm');if(signupForm){signupForm.addEventListener('submit',async ev=>{ev.preventDefault();if(!signupForm.reportValidity())return;const status=document.getElementById('formStatus'),submit=signupForm.querySelector('button[type="submit"]');const email=signupForm.elements.namedItem('email').value.trim();status.dataset.error='false';status.dataset.success='false';status.textContent='Submitting your signup…';submit.disabled=true;try{if(location.protocol==='file:')throw new Error('This local preview cannot accept signups. Deploy with a configured Cloudflare D1 database to enable joining.');const res=await fetch('/api/subscribe',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
  email,
  consent:signupForm.elements.namedItem('consent').checked===true,
  website:signupForm.elements.namedItem('website')?.value||'',
  turnstileToken:signupForm.elements.namedItem('cf-turnstile-response')?.value||''
})});let data={};try{data=await res.json()}catch{}if(!res.ok)throw new Error(data.error||'We couldn\'t complete your signup. Please try again.');status.textContent=data.message||'Thank you for joining Human Override.';status.dataset.success='true';signupForm.reset()}catch(error){status.textContent=error.message||'Unable to subscribe right now.';status.dataset.error='true'}finally{submit.disabled=false;if(window.turnstile&&typeof window.turnstile.reset==='function')window.turnstile.reset()}})}
// Hosted payment URLs are read from Cloudflare Pages environment settings.
// The two payment modes have separate destinations; monthly never falls back to one-time.
const amountButtons=[...document.querySelectorAll('.amounts button[data-amount]')];
const frequencyButtons=[...document.querySelectorAll('.support-frequency button[data-frequency]')];
const supportButton=document.getElementById('donationButton');
const supportStatus=document.getElementById('supportStatus');
const supportChoice=document.getElementById('supportChoice');
let selectedAmount='25';
let frequency='once';
let supportConfig={links:{},monthlyLinks:{},fallbackUrl:''};
function safeCheckoutUrl(url){try{const u=new URL(String(url||''));return u.protocol==='https:'&&!u.username&&!u.password&&String(url).length<=2000?u.href:''}catch{return ''}}
function updateContribution(){
  amountButtons.forEach(b=>{
    b.hidden=(b.dataset.only&&b.dataset.only!==frequency)||false;
    b.setAttribute('aria-pressed',String(!b.hidden&&b.dataset.amount===selectedAmount));
  });
  frequencyButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frequency===frequency)));
  if(supportChoice){
    const isOther=selectedAmount==='other';
    supportChoice.querySelector('strong').textContent=isOther?'Your choice':`$${selectedAmount}`;
    supportChoice.querySelector('span').textContent=frequency==='monthly'?'/ month':'one-time contribution';
  }
  const monthly=frequency==='monthly';
  const selectedLinks=monthly?supportConfig.monthlyLinks:supportConfig.links;
  const amountUrl=safeCheckoutUrl(selectedLinks?.[selectedAmount]);
  // A fallback fundraiser is acceptable for one-time contributions ONLY.
  const fallback=monthly?'':safeCheckoutUrl(supportConfig.fallbackUrl);
  const url=amountUrl||fallback;
  if(!supportButton)return;
  supportButton.classList.toggle('is-inactive',!url);
  supportButton.setAttribute('aria-disabled',String(!url));
  supportButton.href=url||'#support';
  supportButton.innerHTML=(monthly?'START MONTHLY SUPPORT':'CONTRIBUTE ONCE')+' <span aria-hidden="true">↗</span>';
  if(url){
    supportButton.target='_blank'; supportButton.rel='noopener noreferrer';
    if(supportStatus)supportStatus.textContent=monthly?'Stripe will securely set up your automatic monthly contribution. You can cancel future payments through Stripe.':amountUrl?'You will continue to secure checkout for your selected contribution.':'You will choose or confirm your amount on the fundraising page.';
  }else{
    supportButton.removeAttribute('target');supportButton.removeAttribute('rel');
    if(supportStatus)supportStatus.textContent=monthly?'Monthly checkout is not connected for this amount yet.':'Online contributions are not connected yet.';
  }
}
amountButtons.forEach(b=>b.addEventListener('click',()=>{selectedAmount=b.dataset.amount;updateContribution()}));
frequencyButtons.forEach(b=>b.addEventListener('click',()=>{
  frequency=b.dataset.frequency;
  if(frequency==='monthly'&&selectedAmount==='other')selectedAmount='25';
  if(frequency==='once'&&selectedAmount==='5')selectedAmount='25';
  updateContribution();
}));
if(supportButton)supportButton.addEventListener('click',e=>{if(supportButton.getAttribute('aria-disabled')==='true')e.preventDefault()});
updateContribution();
fetch('/api/config',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{
  supportConfig={links:data?.links||{},monthlyLinks:data?.monthlyLinks||{},fallbackUrl:data?.fallbackUrl||''};updateContribution();
}).catch(()=>{if(supportStatus)supportStatus.textContent='Contribution checkout is temporarily unavailable.'});
