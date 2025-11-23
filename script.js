// Shared utilities + scroll reveal
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function setYear(){
  const el = $('#year');
  if(el) el.textContent = new Date().getFullYear();
}

function initReveal(){
  const els = $$('.reveal');
  if(!('IntersectionObserver' in window) || els.length===0) {
    els.forEach(e=>e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
  els.forEach(e=>io.observe(e));
}

// ----- Cart + Shop (placeholders) -----
const PRODUCTS = [
  { id:'bubble-starter', name:'Bubble Starter', price:49.99, tag:'device',
    desc:'Core phrases + 2 record buttons. Best for first-time users.' },
  { id:'bubble-pro', name:'Bubble Pro', price:69.99, tag:'device',
    desc:'Louder speaker, longer battery, premium finish (placeholder).' },
  { id:'bubble-mini', name:'Bubble Mini', price:39.99, tag:'device',
    desc:'Smaller size for travel and quick routines (placeholder).' },
  { id:'carry-case', name:'Carry Case', price:14.99, tag:'accessory',
    desc:'Soft protective case with strap (placeholder).' },
  { id:'icon-pack', name:'Extra Icon Pack', price:9.99, tag:'accessory',
    desc:'Sticker icons for custom routines (placeholder).' },
  { id:'desk-stand', name:'Desk Stand', price:12.99, tag:'accessory',
    desc:'Stable stand for classrooms or therapy rooms (placeholder).' }
];

const Cart = (() => {
  let cart = [];
  const drawer = $('#cartDrawer');
  const itemsEl = $('#cartItems');
  const totalEl = $('#cartTotal');

  const formatPrice = (n)=> new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'}).format(n);

  function open(){ if(drawer) drawer.classList.add('open'); }
  function close(){ if(drawer) drawer.classList.remove('open'); }
  function clear(){ cart=[]; render(); }

  function add(id){ cart.push(id); render(); open(); }

  function render(){
    if(!itemsEl || !totalEl) return;
    if(cart.length===0){
      itemsEl.innerHTML = `<div class="card">Your cart is empty.</div>`;
      totalEl.textContent = formatPrice(0);
      return;
    }
    const grouped = cart.reduce((acc,id)=> (acc[id]=(acc[id]||0)+1, acc), {});
    itemsEl.innerHTML = Object.entries(grouped).map(([id, qty])=>{
      const p = PRODUCTS.find(x=>x.id===id);
      return `
        <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong>${p.name}</strong><br>
            <small style="color:var(--muted)">${qty} × ${formatPrice(p.price)}</small>
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <button class="btn btn-ghost" style="padding:6px 10px;" data-dec="${id}">−</button>
            <button class="btn btn-ghost" style="padding:6px 10px;" data-inc="${id}">+</button>
          </div>
        </div>
      `;
    }).join('');
    const total = cart.reduce((s,id)=> s + (PRODUCTS.find(p=>p.id===id)?.price||0), 0);
    totalEl.textContent = formatPrice(total);
  }

  function wire(){
    const closeBtn = $('#closeCart');
    const clearBtn = $('#clearCart');
    closeBtn && closeBtn.addEventListener('click', close);
    clearBtn && clearBtn.addEventListener('click', clear);

    document.body.addEventListener('click', (e)=>{
      const inc = e.target.closest('[data-inc]');
      const dec = e.target.closest('[data-dec]');
      if(inc){ cart.push(inc.dataset.inc); render(); }
      if(dec){ const i=cart.indexOf(dec.dataset.dec); if(i>-1) cart.splice(i,1); render(); }
      const addBtn = e.target.closest('[data-add]');
      if(addBtn) add(addBtn.dataset.add);
    });
  }

  return { open, close, clear, add, render, wire, formatPrice };
})();

function renderShopGrid(){
  const grid = $('#productGrid');
  if(!grid) return;

  const card = (p)=>`
    <article class="card reveal" data-tag="${p.tag}">
      <div class="product-card-media"></div>
      <div style="display:flex; justify-content:space-between; gap:8px; margin-top:12px; align-items:flex-start;">
        <div>
          <h3 style="margin:0 0 4px;">${p.name}</h3>
          <p style="margin:0; color:var(--muted); font-size:.95rem;">${p.desc}</p>
        </div>
        <div style="font-weight:700;">${Cart.formatPrice(p.price)}</div>
      </div>
      <div style="display:flex; gap:8px; margin-top:12px;">
        <a class="btn btn-ghost" style="padding:8px 12px;" href="product.html?id=${p.id}">View</a>
        <button class="btn btn-primary" style="padding:8px 12px;" data-add="${p.id}">Add to cart</button>
      </div>
    </article>
  `;

  grid.innerHTML = PRODUCTS.map(card).join('');
  initReveal(); // re-init for inserted nodes

  const buttons = $$('[data-filter]');
  buttons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      buttons.forEach(b=>b.style.borderColor='rgba(255,255,255,.12)');
      btn.style.borderColor='rgba(78,161,255,.6)';
      const f = btn.dataset.filter;
      $$('.card', grid).forEach(c=>{
        c.style.display = (f==='all' || c.dataset.tag===f) ? '' : 'none';
      });
    });
  });
}

function renderProductDetail(){
  const mount = $('#productDetail');
  if(!mount) return;
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || 'bubble-starter';
  const p = PRODUCTS.find(x=>x.id===id) || PRODUCTS[0];

  mount.innerHTML = `
    <div class="product-img reveal">
      <h3 style="margin-top:0">Product photo placeholder</h3>
      <div style="height:320px; border-radius:18px; background:linear-gradient(135deg, rgba(78,161,255,.25), rgba(255,255,255,.02)); border:1px solid rgba(255,255,255,.06);"></div>
    </div>
    <div class="reveal delay-1">
      <span class="badge">${p.tag==='device'?'Device':'Accessory'}</span>
      <h1 style="margin-top:10px">${p.name}</h1>
      <p class="lead">${p.desc}</p>
      <div class="price">${Cart.formatPrice(p.price)}</div>
      <ul class="clean">
        <li>Placeholder feature 1</li>
        <li>Placeholder feature 2</li>
        <li>Placeholder feature 3</li>
      </ul>
      <div class="buy-row">
        <button class="btn btn-primary" data-add="${p.id}">Add to cart</button>
        <a class="btn btn-ghost" href="shop.html">Back to shop</a>
      </div>
    </div>
  `;
  initReveal();
}

document.addEventListener('DOMContentLoaded', ()=>{
  setYear();
  initReveal();
  Cart.wire();
  Cart.render();
  renderShopGrid();
  renderProductDetail();

  // allow nav CTA "Buy Bubble" with href="#buy" to open cart on any page
  const buy = document.querySelector('a[href="#buy"]');
  if(buy){
    buy.addEventListener('click',(e)=>{e.preventDefault(); Cart.open();});
  }
});
