// ============================================
// El Rincón de las Mascotas — main.js
// ============================================

// ── Carrito (localStorage) ──────────────────
let carrito = JSON.parse(localStorage.getItem('carrito') || '[]');

function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
  actualizarContadorCarrito();
}

function actualizarContadorCarrito() {
  const total = carrito.reduce((sum, p) => sum + p.cantidad, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'flex' : 'none';
  });
}

function agregarAlCarrito(id, nombre, precio, emoji) {
  const existe = carrito.find(p => p.id === id);
  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({ id, nombre, precio, emoji, cantidad: 1 });
  }
  guardarCarrito();
  mostrarToast(`✅ ${nombre} agregado al carrito`);
}

function eliminarDelCarrito(id) {
  carrito = carrito.filter(p => p.id !== id);
  guardarCarrito();
  renderizarCarrito();
}

function cambiarCantidad(id, delta) {
  const prod = carrito.find(p => p.id === id);
  if (prod) {
    prod.cantidad += delta;
    if (prod.cantidad <= 0) eliminarDelCarrito(id);
    else { guardarCarrito(); renderizarCarrito(); }
  }
}

// ── Toast ────────────────────────────────────
function mostrarToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ── Render carrito ───────────────────────────
function renderizarCarrito() {
  const tbody = document.getElementById('carrito-tbody');
  const resumen = document.getElementById('resumen-total');
  if (!tbody) return;

  if (carrito.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:2rem;color:#888">
      Tu carrito está vacío. <a href="catalogo.html" style="color:var(--verde-dark);font-weight:700">Ver productos</a>
    </td></tr>`;
    if (resumen) resumen.textContent = '$0.00';
    return;
  }

  tbody.innerHTML = carrito.map(p => `
    <tr>
      <td>
        <div class="carrito-prod">
          <div class="mini-img">${p.emoji}</div>
          <div>
            <h4>${p.nombre}</h4>
            <p>Precio unitario: $${p.precio.toFixed(2)}</p>
          </div>
        </div>
      </td>
      <td>$${p.precio.toFixed(2)}</td>
      <td>
        <div class="qty-ctrl">
          <button onclick="cambiarCantidad('${p.id}', -1)">−</button>
          <span>${p.cantidad}</span>
          <button onclick="cambiarCantidad('${p.id}', 1)">+</button>
        </div>
      </td>
      <td><strong>$${(p.precio * p.cantidad).toFixed(2)}</strong></td>
      <td><button class="btn-eliminar" onclick="eliminarDelCarrito('${p.id}')">🗑️</button></td>
    </tr>
  `).join('');

  const subtotal = carrito.reduce((s, p) => s + p.precio * p.cantidad, 0);
  const envio = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + envio;

  document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('envio').textContent = envio === 0 ? 'Gratis 🎉' : `$${envio.toFixed(2)}`;
  if (resumen) resumen.textContent = `$${total.toFixed(2)}`;
}

// ── Filtros catálogo ─────────────────────────
function filtrarProductos() {
  const categoria = document.getElementById('filtro-cat')?.value || '';
  const precio    = document.getElementById('filtro-precio')?.value || '';
  const mascota   = document.getElementById('filtro-mascota')?.value || '';

  document.querySelectorAll('.product-card').forEach(card => {
    const cat  = card.dataset.categoria || '';
    const prec = parseFloat(card.dataset.precio || 0);
    const mas  = card.dataset.mascota || '';

    let visible = true;
    if (categoria && cat !== categoria) visible = false;
    if (mascota   && mas !== mascota)   visible = false;
    if (precio === 'menor20' && prec >= 20) visible = false;
    if (precio === '20a50'   && (prec < 20 || prec > 50)) visible = false;
    if (precio === 'mayor50' && prec <= 50) visible = false;

    card.closest('.product-col').style.display = visible ? '' : 'none';
  });
}

function limpiarFiltros() {
  ['filtro-cat','filtro-precio','filtro-mascota'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.querySelectorAll('.product-col').forEach(c => c.style.display = '');
}

// ── Cantidad detalle ─────────────────────────
function initCantidadDetalle() {
  const input = document.getElementById('cant-detalle');
  if (!input) return;
  document.getElementById('cant-menos')?.addEventListener('click', () => {
    if (input.value > 1) input.value--;
  });
  document.getElementById('cant-mas')?.addEventListener('click', () => {
    input.value++;
  });
}

// ── Pago opciones ────────────────────────────
function initPagoOpciones() {
  document.querySelectorAll('.pago-opcion').forEach(op => {
    op.addEventListener('click', () => {
      document.querySelectorAll('.pago-opcion').forEach(o => o.classList.remove('selected'));
      op.classList.add('selected');
      const metodo = op.dataset.metodo;
      document.querySelectorAll('.pago-campos').forEach(c => c.style.display = 'none');
      const campos = document.getElementById(`campos-${metodo}`);
      if (campos) campos.style.display = 'grid';
    });
  });
}

// ── Formulario contacto ──────────────────────
function initFormContacto() {
  const form = document.getElementById('form-contacto');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    mostrarToast('✅ Mensaje enviado. ¡Pronto te contactaremos!');
    form.reset();
  });
}

// ── Formulario checkout ──────────────────────
function initFormCheckout() {
  const form = document.getElementById('form-checkout');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const check = document.getElementById('acepta-terminos');
    if (check && !check.checked) {
      mostrarToast('⚠️ Debes aceptar los términos y condiciones.');
      return;
    }
    carrito = [];
    guardarCarrito();
    mostrarToast('🎉 ¡Compra realizada con éxito! Gracias por tu pedido.');
    setTimeout(() => window.location.href = 'index.html', 2500);
  });
}

// ── Búsqueda ─────────────────────────────────
function initBusqueda() {
  document.querySelectorAll('.search-bar button').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.previousElementSibling?.value.trim();
      if (q) window.location.href = `catalogo.html?q=${encodeURIComponent(q)}`;
    });
  });
  document.querySelectorAll('.search-bar input').forEach(inp => {
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const q = inp.value.trim();
        if (q) window.location.href = `catalogo.html?q=${encodeURIComponent(q)}`;
      }
    });
  });
}

// ── Init ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  actualizarContadorCarrito();
  renderizarCarrito();
  initCantidadDetalle();
  initPagoOpciones();
  initFormContacto();
  initFormCheckout();
  initBusqueda();
});
