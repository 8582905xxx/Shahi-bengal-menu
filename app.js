
async function loadMenu(){
  const res = await fetch('menu.json');
  const data = await res.json();
  const menuDiv = document.getElementById('menu');
  for(const [cat, items] of Object.entries(data)){
    const catDiv = document.createElement('div');
    catDiv.className = 'category';
    catDiv.innerHTML = `<h3>${cat}</h3>`;
    items.forEach(it=>{
      const priceText = it.price ? ('₹'+it.price) : '—';
      const sizeText = it.size ? (' ('+it.size+')') : '';
      const itemDiv = document.createElement('div');
      itemDiv.className = 'item';
      itemDiv.innerHTML = `<div class="meta"><strong>${it.name}</strong><small class="muted">${sizeText}</small></div><div><div style="text-align:right">${priceText}</div><button data-name="${it.name}" data-price="${it.price||0}">Add</button></div>`;
      catDiv.appendChild(itemDiv);
    });
    menuDiv.appendChild(catDiv);
  }

  // cart
  window.cart = [];
  document.getElementById('menu').addEventListener('click', e=>{
    if(e.target.tagName === 'BUTTON'){
      const name = e.target.getAttribute('data-name');
      const price = Number(e.target.getAttribute('data-price') || 0);
      addToCart(name, price);
    }
  });
  document.getElementById('place-order').addEventListener('click', placeOrder);
}

function addToCart(name, price){
  const existing = window.cart.find(c=>c.name===name);
  if(existing){ existing.qty++; existing.subtotal = existing.qty*existing.price; }
  else { window.cart.push({name, price, qty:1, subtotal: price}); }
  renderCart();
}

function renderCart(){
  const container = document.getElementById('cart-items');
  container.innerHTML = '';
  let total = 0;
  window.cart.forEach((c,idx)=>{
    total += (c.subtotal||0);
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `<div>${c.name} x ${c.qty}</div><div>₹${c.subtotal||0} <button data-idx="${idx}">Remove</button></div>`;
    container.appendChild(row);
  });
  document.getElementById('cart-total').textContent = total;
  // remove handler
  container.querySelectorAll('button').forEach(btn=>btn.addEventListener('click', e=>{
    const idx = Number(e.target.getAttribute('data-idx'));
    if(window.cart[idx].qty>1){ window.cart[idx].qty--; window.cart[idx].subtotal = window.cart[idx].qty*window.cart[idx].price; }
    else { window.cart.splice(idx,1); }
    renderCart();
  }));
}

function placeOrder(){
  if(!window.cart.length){ alert('Cart is empty'); return; }
  const order = {
    time: new Date().toISOString(),
    items: window.cart.map(c=>({name:c.name, qty:c.qty, price:c.price})),
    total: window.cart.reduce((s,c)=>s + (c.qty*c.price),0)
  };
  // For prototype: show JSON on screen and also prompt to copy
  const resultDiv = document.getElementById('order-result');
  resultDiv.innerHTML = '<div class="order-json"><strong>Order (copy & send to kitchen/admin):</strong>\n' + JSON.stringify(order, null, 2) + '</div>';
  // Optionally reset cart
  window.cart = [];
  renderCart();
}

loadMenu();
