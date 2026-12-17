document.addEventListener('DOMContentLoaded', () => {
	const STORAGE_KEY = 'baristas_cart_bs';
	const CUSTOM_IMAGES_KEY = 'baristas_custom_images_v2';
	const CUSTOM_PRICES_KEY = 'baristas_custom_prices_v1';
	const CUSTOM_PRODUCTS_KEY = 'baristas_custom_products_v1';
	const ORDERS_HISTORY_KEY = 'baristas_orders_history';
	const ADMIN_SESSION_KEY = 'baristas_admin_active';
	const ADMIN_PASS = 'baristas2026'; // <-- Cambia la contraseña aquí
	const DEFAULT_EXCEL_FILE_NAME = 'pedidos_baristas'; // <-- Nombre predeterminado del CSV

	let cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
	let customImages = JSON.parse(localStorage.getItem(CUSTOM_IMAGES_KEY)) || {};
	let customPrices = JSON.parse(localStorage.getItem(CUSTOM_PRICES_KEY)) || {};
	let customProducts = JSON.parse(localStorage.getItem(CUSTOM_PRODUCTS_KEY)) || [];
	let ordersHistory = JSON.parse(localStorage.getItem(ORDERS_HISTORY_KEY)) || [];
	let isAdmin = sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';

	const currentPage = window.location.pathname.split('/').pop() || 'index.html';

	// Elementos del DOM
	const cartCountEl = document.getElementById('cartCount');
	const orderModal = document.getElementById('orderModal');
	const btnOpenCart = document.getElementById('btnOpenCart');
	const btnCloseModal = document.getElementById('btnCloseModal');
	const orderTableBody = document.getElementById('orderTableBody');
	const emptyCartMsg = document.getElementById('emptyCartMsg');
	const orderTotalAmount = document.getElementById('orderTotalAmount');
	const btnClearCart = document.getElementById('btnClearCart');
	const btnPrintOrder = document.getElementById('btnPrintOrder');
	const orderForm = document.getElementById('orderForm');
	const btnSaveOrderExcel = document.getElementById('btnSaveOrderExcel');

	// Elementos de pedidos.html (solo visibles en Modo Admin)
	const adminLockedBox = document.getElementById('adminLockedBox');
	const adminHistoryContent = document.getElementById('adminHistoryContent');
	const btnUnlockHistory = document.getElementById('btnUnlockHistory');
	const historyTableBody = document.getElementById('historyTableBody');
	const emptyHistoryMsg = document.getElementById('emptyHistoryMsg');
	const historyTotalCount = document.getElementById('historyTotalCount');
	const historyGrandTotal = document.getElementById('historyGrandTotal');
	const btnPrintHistory = document.getElementById('btnPrintHistory');
	const btnClearHistory = document.getElementById('btnClearHistory');
	const btnExportHistoryCsv = document.getElementById('btnExportHistoryCsv');

	// Catálogo completo de todas las páginas para buscar desde index.html
	const FULL_CATALOG = [
		// Para Picar (44.jpeg y 55.jpeg)
		{ id: 'picar-d-americano', name: 'D. Americano', price: 57, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-d-boliviano', name: 'D. Boliviano', price: 27, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-d-clasico', name: 'D. Clásico', price: 30, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-omelet', name: 'Omelet Jamón y Queso', price: 25, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-d-avocado', name: 'D. Avocado', price: 57, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-s-jamon', name: 'S. Jamón y Queso', price: 24, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-s-palta', name: 'S. Palta', price: 27, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-s-croisan', name: 'S. Croissant de Jamón y Queso', price: 26, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-papas', name: 'Porción de Papas', price: 15, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-s-croisan-tocino', name: 'S. Croissant Jamón o Tocino', price: 30, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-cheesecake', name: 'Cheesecake de Temporada', price: 26, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-galletas', name: 'Galletas', price: 12, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-panqueques-fr', name: 'Panqueques Frutos Rojos', price: 28, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-panqueques-choc', name: 'Panqueques Chocolate', price: 30, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-croisant-choc', name: 'Croissant de Chocolate', price: 27, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-brownie', name: 'Brownie', price: 15, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-brownie-helado', name: 'Brownie con Helado', price: 20, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-croisan-fr', name: 'Croissant de Frutos Rojos', price: 27, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-emp-horno', name: 'Empanadas al Horno', price: 7, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-rollo-queso', name: 'Rollo de Queso', price: 7, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-croisan-clasico', name: 'Croissant Clásico', price: 14, page: 'para-picar.html', cat: 'Para Picar' },
		{ id: 'picar-cunape', name: 'Cuñapé', price: 8, page: 'para-picar.html', cat: 'Para Picar' },

		// Algo Caliente (33.jpeg)
		{ id: 'cal-inf-clasica', name: 'Infusiones Clásicas', price: 8, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-te-chai', name: 'Té Chai', price: 18, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-te-casa', name: 'Té de la Casa', price: 12, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-capuccino', name: 'Capuccino', price: 20, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-latte', name: 'Latte ?', price: 25, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-flatwite', name: 'Flat White', price: 22, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-cortado', name: 'Cortado', price: 15, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-americano', name: 'Americano', price: 14, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-espreso', name: 'Espresso', price: 10, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-mocha', name: 'Café Mocha', price: 23, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-choc-latte', name: 'Chocolate Latte', price: 20, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-choc-casa', name: 'Chocolate de la Casa', price: 24, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-submarino', name: 'Submarino', price: 22, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-ext-esencia', name: 'Extra Esencia', price: 5, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-ext-crema', name: 'Extra Crema', price: 5, page: 'algo-caliente.html', cat: 'Algo Caliente' },
		{ id: 'cal-vaso-leche', name: 'Vaso de Leche', price: 10, page: 'algo-caliente.html', cat: 'Algo Caliente' },

		// Bebidas Frías (22.jpeg)
		{ id: 'fria-soda', name: 'Coca, Fanta, Sprite 500 ml', price: 8, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-agua', name: 'Agua 500 ml', price: 8, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-agua-gas', name: 'Agua con Gas 500 ml', price: 8, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-temporada', name: 'Soda de Temporada', price: 20, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-shakerato', name: 'Shakerato', price: 25, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-ice-tea', name: 'Ice Tea', price: 22, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-kombucha', name: 'Kombucha de Temporada', price: 16, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-jugo-agua', name: 'Jugo con Agua', price: 18, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-jugo-leche', name: 'Jugo con Leche', price: 23, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-latte-frio', name: 'Latte Frío', price: 27, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-latte-vainalla', name: 'Latte Vainilla', price: 29, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-latte-caramelo', name: 'Latte Caramelo', price: 29, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-americano-frio', name: 'Americano Frío', price: 18, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-affogato', name: 'Affogato', price: 20, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-frappe-frutas', name: 'Frappé de Frutas', price: 24, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-frape-cafe', name: 'Frappé de Café con Leche', price: 26, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-frape-choc', name: 'Frappé de Chocolate', price: 26, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-malteadas', name: 'Malteadas', price: 28, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-stranbery-matcha', name: 'Strawberry Matcha', price: 27, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-matcha-latte', name: 'Matcha Latte', price: 20, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },
		{ id: 'fria-chai-latte', name: 'Chai Latte', price: 20, page: 'bebidas-frias.html', cat: 'Bebidas Frías' },

		// Elixir (55.jpeg)
		{ id: 'elixir-mojito', name: 'Mojito', price: 30, page: 'elixir.html', cat: 'Elixir' },
		{ id: 'elixir-chuflay', name: 'Chuflay', price: 30, page: 'elixir.html', cat: 'Elixir' },
		{ id: 'elixir-singani-sour', name: 'Singani Sour', price: 35, page: 'elixir.html', cat: 'Elixir' },
		{ id: 'elixir-daiquiri', name: 'Daiquiri', price: 35, page: 'elixir.html', cat: 'Elixir' },
	];

	function escapeHtml(str) {
		return String(str).replace(/[&<>"']/g, (ch) => ({
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#39;',
		}[ch]));
	}

	function createFallbackDataUrl(label) {
		const safeLabel = String(label || 'Baristas').slice(0, 26);
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f3ece4"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#8c6239" font-family="Arial, sans-serif" font-size="22" font-weight="bold">${safeLabel}</text></svg>`;
		return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
	}

	function showToast(message) {
		const existing = document.querySelector('.toast-notification');
		if (existing) existing.remove();
		const toast = document.createElement('div');
		toast.className = 'toast-notification';
		toast.textContent = message;
		document.body.appendChild(toast);
		setTimeout(() => toast.remove(), 2500);
	}

	// =====================================
	//      HISTORIAL DE PEDIDOS Y CSV
	// =====================================
	function saveOrderToHistory(customer, tableOrPhone, orderType, notes, items, totalText) {
		const numericTotal = items.reduce((acc, i) => acc + Number(i.price) * Number(i.qty), 0);
		const record = {
			fecha: new Date().toLocaleString('es-BO'),
			cliente: customer,
			mesaTel: tableOrPhone,
			modalidad: orderType,
			notas: notes || '',
			productos: items.map((i) => `${i.name} x${i.qty} (${i.price * i.qty} BS)`).join(' | '),
			total: totalText,
			totalNum: numericTotal,
		};
		ordersHistory.push(record);
		localStorage.setItem(ORDERS_HISTORY_KEY, JSON.stringify(ordersHistory));
		renderOrdersHistory();
		return record;
	}

	function renderOrdersHistory() {
		if (!historyTableBody) return;

		if (adminLockedBox) {
			adminLockedBox.style.display = isAdmin ? 'none' : 'flex';
		}
		if (adminHistoryContent) {
			adminHistoryContent.style.display = isAdmin ? 'block' : 'none';
		}

		if (!isAdmin) {
			historyTableBody.innerHTML = '';
			return;
		}

		historyTableBody.innerHTML = '';
		if (historyTotalCount) historyTotalCount.textContent = String(ordersHistory.length);

		let grandTotal = 0;
		if (ordersHistory.length === 0) {
			if (emptyHistoryMsg) emptyHistoryMsg.style.display = 'block';
			if (historyGrandTotal) historyGrandTotal.textContent = '0 BS';
			return;
		}

		if (emptyHistoryMsg) emptyHistoryMsg.style.display = 'none';

		ordersHistory.forEach((order, idx) => {
			const val =
				typeof order.totalNum === 'number'
					? order.totalNum
					: parseFloat(String(order.total || '0').replace(/[^\d.]/g, '')) || 0;
			grandTotal += val;

			const tr = document.createElement('tr');
			tr.innerHTML = `
				<td><strong>${idx + 1}</strong></td>
				<td>${escapeHtml(order.fecha || '')}</td>
				<td>${escapeHtml(order.cliente || '')}</td>
				<td>${escapeHtml(order.mesaTel || '')}</td>
				<td>${escapeHtml(order.modalidad || '')}</td>
				<td>${escapeHtml(order.productos || '')}</td>
				<td>${escapeHtml(order.notas || '-')}</td>
				<td><strong>${escapeHtml(order.total || `${val} BS`)}</strong></td>
			`;
			historyTableBody.appendChild(tr);
		});

		if (historyGrandTotal) historyGrandTotal.textContent = `${grandTotal} BS`;
	}

	function buildCsvFromOrders(ordersList) {
		const headers = ['Nro', 'Fecha', 'Cliente', 'Mesa/Telefono', 'Modalidad', 'Productos', 'Notas', 'Total'];
		const rows = ordersList.map((o, idx) =>
			[idx + 1, o.fecha, o.cliente, o.mesaTel, o.modalidad, o.productos, o.notas, o.total]
				.map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`)
				.join(';')
		);
		return '\uFEFF' + [headers.join(';'), ...rows].join('\n');
	}

	function downloadExcelFile(ordersList) {
		if (!isAdmin) {
			alert('Solo el Modo Admin puede exportar el historial.');
			return;
		}
		if (!ordersList || ordersList.length === 0) {
			alert('Aún no hay pedidos guardados para exportar.');
			return;
		}
		const cleanName =
			(DEFAULT_EXCEL_FILE_NAME || 'pedidos_baristas')
				.trim()
				.replace(/[\\/:*?"<>|]+/g, '_')
				.replace(/\.(csv|xlsx)$/i, '') || 'pedidos_baristas';
		const csvContent = buildCsvFromOrders(ordersList);
		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${cleanName}.csv`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
		showToast(`Exportado en ${cleanName}.csv`);
	}

	window.exportOrdersToExcel = function () {
		downloadExcelFile(ordersHistory);
	};

	if (btnUnlockHistory) {
		btnUnlockHistory.addEventListener('click', () => {
			if (!isAdmin) toggleAdminMode();
		});
	}

	if (btnSaveOrderExcel) {
		btnSaveOrderExcel.addEventListener('click', () => {
			if (cart.length === 0) {
				alert('Agrega al menos un producto antes de guardar el pedido.');
				return;
			}
			const customer = (document.getElementById('customerName')?.value || '').trim() || 'Sin nombre';
			const tableOrPhone = (document.getElementById('tableOrPhone')?.value || '').trim() || 'Sin mesa/tel';
			const orderType = document.getElementById('orderType')?.value || 'Consumo en local';
			const orderNotes = document.getElementById('orderNotes')?.value || '';
			const total = orderTotalAmount ? orderTotalAmount.textContent : '0 BS';

			saveOrderToHistory(customer, tableOrPhone, orderType, orderNotes, cart, total);
			if (isAdmin) {
				const bar = document.getElementById('adminBar');
				if (bar) bar.remove();
			}
			applyAdminState();
			showToast('Pedido guardado en el historial');
		});
	}

	if (btnPrintHistory) {
		btnPrintHistory.addEventListener('click', () => {
			if (!isAdmin) {
				alert('Activa el Modo Admin para imprimir el historial.');
				return;
			}
			if (ordersHistory.length === 0) {
				alert('No hay pedidos guardados para imprimir.');
				return;
			}
			window.print();
		});
	}

	if (btnClearHistory) {
		btnClearHistory.addEventListener('click', () => {
			if (!isAdmin || ordersHistory.length === 0) return;
			if (confirm('¿Deseas borrar todo el historial de pedidos guardado?')) {
				ordersHistory = [];
				localStorage.setItem(ORDERS_HISTORY_KEY, JSON.stringify(ordersHistory));
				renderOrdersHistory();
				const bar = document.getElementById('adminBar');
				if (bar) bar.remove();
				applyAdminState();
				showToast('Historial borrado');
			}
		});
	}

	if (btnExportHistoryCsv) {
		btnExportHistoryCsv.addEventListener('click', () => downloadExcelFile(ordersHistory));
	}

	// =====================================
	//        MODO ADMINISTRADOR
	// =====================================
	function injectAdminUI() {
		const userIcon = document.querySelector('.container-user > i.fa-user');
		if (userIcon && !document.getElementById('btnAdminToggle')) {
			const adminBtn = document.createElement('button');
			adminBtn.type = 'button';
			adminBtn.id = 'btnAdminToggle';
			adminBtn.className = 'btn-admin-toggle';
			adminBtn.title = isAdmin ? 'Salir de Modo Admin' : 'Ingresar a Modo Admin';
			adminBtn.innerHTML = `<i class="fa-solid ${isAdmin ? 'fa-unlock' : 'fa-user'}"></i>`;
			adminBtn.addEventListener('click', toggleAdminMode);
			userIcon.replaceWith(adminBtn);
		}

		let adminBar = document.getElementById('adminBar');
		if (isAdmin && !adminBar) {
			adminBar = document.createElement('div');
			adminBar.id = 'adminBar';
			adminBar.className = 'admin-bar no-print';
			adminBar.innerHTML = `
				<span><i class="fa-solid fa-shield-halved"></i> Modo Admin (${ordersHistory.length} pedidos)</span>
				<div class="admin-bar-actions">
					<button type="button" id="btnAddNewProduct" class="btn-admin-add"><i class="fa-solid fa-plus"></i> Agregar Producto</button>
					<button type="button" id="btnExportExcel" class="btn-admin-add"><i class="fa-solid fa-file-excel"></i> Exportar Excel</button>
					<button type="button" id="btnAdminLogout" class="btn-admin-logout"><i class="fa-solid fa-right-from-bracket"></i> Salir</button>
				</div>
			`;
			document.body.appendChild(adminBar);
			document.getElementById('btnAddNewProduct').addEventListener('click', openAddProductModal);
			document.getElementById('btnExportExcel').addEventListener('click', window.exportOrdersToExcel);
			document.getElementById('btnAdminLogout').addEventListener('click', () => {
				isAdmin = false;
				sessionStorage.removeItem(ADMIN_SESSION_KEY);
				applyAdminState();
				showToast('Saliste del Modo Admin');
			});
		} else if (!isAdmin && adminBar) {
			adminBar.remove();
		}

		if (!document.getElementById('addProductModal')) {
			const modal = document.createElement('div');
			modal.id = 'addProductModal';
			modal.className = 'order-modal';
			modal.innerHTML = `
				<div class="order-modal-content" style="max-width: 50rem;">
					<div class="order-modal-header">
						<h2><i class="fa-solid fa-plus-circle"></i> Nuevo Producto</h2>
						<button type="button" class="btn-close-modal" id="btnCloseAddProduct">&times;</button>
					</div>
					<form id="addProductForm" class="order-form">
						<div class="form-group" style="margin-bottom: 1.2rem;">
							<label for="newProdName">Nombre del Producto:</label>
							<input type="text" id="newProdName" required placeholder="Ej. Torta Tres Leches" />
						</div>
						<div class="form-group" style="margin-bottom: 1.2rem;">
							<label for="newProdPrice">Precio (BS):</label>
							<input type="number" id="newProdPrice" min="1" step="0.5" required placeholder="Ej. 25" />
						</div>
						<div class="form-group" style="margin-bottom: 1.2rem;">
							<label for="newProdDesc">Etiqueta / Descripción corta (opcional):</label>
							<input type="text" id="newProdDesc" placeholder="Ej. Nuevo · Porción" />
						</div>
						<div class="form-group" style="margin-bottom: 1.5rem;">
							<label for="newProdImg">Link de imagen (https://...) o ruta (img/...):</label>
							<input type="text" id="newProdImg" placeholder="https://..." />
						</div>
						<div class="order-actions">
							<button type="submit" class="btn-submit-order"><i class="fa-solid fa-save"></i> Guardar Producto</button>
						</div>
					</form>
				</div>
			`;
			document.body.appendChild(modal);

			document.getElementById('btnCloseAddProduct').addEventListener('click', () => {
				modal.classList.remove('active');
			});
			modal.addEventListener('click', (e) => {
				if (e.target === modal) modal.classList.remove('active');
			});
			document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);
		}
	}

	function toggleAdminMode() {
		if (isAdmin) {
			isAdmin = false;
			sessionStorage.removeItem(ADMIN_SESSION_KEY);
			applyAdminState();
			showToast('Saliste del Modo Admin');
			return;
		}
		const pass = prompt('Ingresa la contraseña de Administrador:');
		if (pass === null) return;
		if (pass === ADMIN_PASS) {
			isAdmin = true;
			sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
			applyAdminState();
			showToast('¡Modo Admin activado!');
		} else {
			alert('Contraseña incorrecta.');
		}
	}

	function applyAdminState() {
		document.body.classList.toggle('admin-mode', isAdmin);
		const adminBtn = document.getElementById('btnAdminToggle');
		if (adminBtn) {
			adminBtn.title = isAdmin ? 'Salir de Modo Admin' : 'Ingresar a Modo Admin';
			adminBtn.innerHTML = `<i class="fa-solid ${isAdmin ? 'fa-unlock' : 'fa-user'}"></i>`;
		}
		injectAdminUI();
		renderOrdersHistory();
	}

	function openAddProductModal() {
		document.getElementById('addProductForm').reset();
		document.getElementById('addProductModal').classList.add('active');
	}

	function handleAddProduct(e) {
		e.preventDefault();
		const name = document.getElementById('newProdName').value.trim();
		const price = Number(document.getElementById('newProdPrice').value);
		const desc = document.getElementById('newProdDesc').value.trim();
		const img = document.getElementById('newProdImg').value.trim();

		if (!name || isNaN(price) || price <= 0) return;

		const newProd = {
			id: `custom-${Date.now()}`,
			name,
			price,
			desc,
			img,
			page: currentPage,
		};

		customProducts.push(newProd);
		localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(customProducts));
		renderCustomProducts();
		setupProducts();
		document.getElementById('addProductModal').classList.remove('active');
		showToast(`Producto agregado: ${name}`);
	}

	function renderCustomProducts() {
		const pageProducts = customProducts.filter((p) => p.page === currentPage);
		if (pageProducts.length === 0) return;

		const existing = document.getElementById('customProductsSection');
		if (existing) existing.remove();

		const main = document.querySelector('main.main-content');
		if (!main) return;

		const section = document.createElement('section');
		section.id = 'customProductsSection';
		section.className = 'container menu-section';
		section.innerHTML = `<h2 class="heading-1">Nuevos Productos</h2><div class="container-products" id="customProductsGrid"></div>`;
		main.appendChild(section);

		const grid = section.querySelector('#customProductsGrid');
		pageProducts.forEach((p) => {
			const card = document.createElement('div');
			card.className = 'card-product';
			card.dataset.name = p.name;
			card.dataset.custom = 'true';
			card.innerHTML = `
				<div class="container-img">
					<img src="${escapeHtml(p.img || '')}" alt="${escapeHtml(p.name)}" />
					${p.desc ? `<span class="discount">${escapeHtml(p.desc)}</span>` : ''}
				</div>
				<div class="content-card-product">
					<h3>${escapeHtml(p.name)}</h3>
					<button type="button" class="add-cart" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}" data-price="${p.price}">
						<i class="fa-solid fa-basket-shopping"></i>
					</button>
					<p class="price">${p.price} BS</p>
				</div>
			`;
			grid.appendChild(card);
		});
	}

	// =====================================
	//   CONFIGURAR IMÁGENES, PRECIOS Y CARRITO
	// =====================================
	function setupProducts() {
		document.querySelectorAll('.card-product').forEach((card) => {
			const addBtn = card.querySelector('.add-cart');
			const imgEl = card.querySelector('.container-img img');
			const imgContainer = card.querySelector('.container-img');
			const priceEl = card.querySelector('.price');
			if (!addBtn || !imgEl || !imgContainer) return;

			const prodId = addBtn.dataset.id || '';
			const prodName = addBtn.dataset.name || card.dataset.name || 'Producto';
			const nameKey = `name:${prodName.toLowerCase().trim()}`;

			if (customPrices[prodId] !== undefined) {
				addBtn.dataset.price = customPrices[prodId];
				if (priceEl) priceEl.textContent = `${customPrices[prodId]} BS`;
			}

			if (!addBtn.dataset.bound) {
				addBtn.dataset.bound = 'true';
				addBtn.addEventListener('click', () => {
					window.addToCart(addBtn.dataset.id, addBtn.dataset.name, addBtn.dataset.price);
				});
			}

			imgEl.removeAttribute('onerror');
			const chosenSrc =
				customImages[prodId] ||
				customImages[nameKey] ||
				card.dataset.imgUrl ||
				addBtn.dataset.imgUrl ||
				imgEl.getAttribute('src');

			let fallbackApplied = false;
			imgEl.onerror = () => {
				if (fallbackApplied) return;
				fallbackApplied = true;
				imgEl.src = createFallbackDataUrl(prodName);
			};
			imgEl.src = chosenSrc && chosenSrc.trim() !== '' ? chosenSrc.trim() : createFallbackDataUrl(prodName);

			if (!imgContainer.querySelector('.btn-edit-img')) {
				const editBtn = document.createElement('button');
				editBtn.type = 'button';
				editBtn.className = 'btn-edit-img admin-only';
				editBtn.title = 'Editar imagen';
				editBtn.innerHTML = '<i class="fa-solid fa-image"></i>';
				editBtn.addEventListener('click', (e) => {
					e.stopPropagation();
					const currentVal = customImages[prodId] || customImages[nameKey] || imgEl.getAttribute('src') || '';
					const newUrl = prompt(
						`Imagen para "${prodName}".\nPega un link directo (https://...) o ruta local (img/foto.jpg):`,
						currentVal.startsWith('data:image/svg+xml') ? '' : currentVal
					);
					if (newUrl === null) return;
					const cleanUrl = newUrl.trim();
					if (cleanUrl === '') {
						delete customImages[prodId];
						delete customImages[nameKey];
						localStorage.setItem(CUSTOM_IMAGES_KEY, JSON.stringify(customImages));
						fallbackApplied = false;
						imgEl.src = createFallbackDataUrl(prodName);
						showToast(`Imagen restablecida para ${prodName}`);
						return;
					}
					fallbackApplied = false;
					customImages[prodId] = cleanUrl;
					customImages[nameKey] = cleanUrl;
					localStorage.setItem(CUSTOM_IMAGES_KEY, JSON.stringify(customImages));
					imgEl.src = cleanUrl;
					showToast(`Imagen guardada para ${prodName}`);
				});
				imgContainer.appendChild(editBtn);
			}

			if (priceEl && !card.querySelector('.btn-edit-price')) {
				const editPriceBtn = document.createElement('button');
				editPriceBtn.type = 'button';
				editPriceBtn.className = 'btn-edit-price admin-only';
				editPriceBtn.title = 'Editar precio';
				editPriceBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
				editPriceBtn.addEventListener('click', (e) => {
					e.stopPropagation();
					const currentPrice = Number(addBtn.dataset.price);
					const input = prompt(`Nuevo precio en BS para "${prodName}":`, currentPrice);
					if (input === null) return;
					const newPrice = Number(input);
					if (isNaN(newPrice) || newPrice <= 0) {
						alert('Ingresa un precio válido mayor a 0.');
						return;
					}
					customPrices[prodId] = newPrice;
					localStorage.setItem(CUSTOM_PRICES_KEY, JSON.stringify(customPrices));
					addBtn.dataset.price = newPrice;
					priceEl.textContent = `${newPrice} BS`;
					showToast(`Precio actualizado: ${prodName} → ${newPrice} BS`);
				});
				imgContainer.appendChild(editPriceBtn);
			}

			if (card.dataset.custom === 'true' && !imgContainer.querySelector('.btn-delete-prod')) {
				const delBtn = document.createElement('button');
				delBtn.type = 'button';
				delBtn.className = 'btn-delete-prod admin-only';
				delBtn.title = 'Eliminar producto';
				delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
				delBtn.addEventListener('click', (e) => {
					e.stopPropagation();
					if (!confirm(`¿Eliminar "${prodName}"?`)) return;
					customProducts = customProducts.filter((p) => p.id !== prodId);
					localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(customProducts));
					card.remove();
					showToast(`Eliminado: ${prodName}`);
				});
				imgContainer.appendChild(delBtn);
			}
		});

		document.querySelectorAll('.gallery img, .card-blog img').forEach((img, idx) => {
			img.removeAttribute('onerror');
			img.onerror = () => {
				img.onerror = null;
				img.src = createFallbackDataUrl(img.alt || `Baristas ${idx + 1}`);
			};
		});
	}

	// Menú móvil
	const btnMenuMobile = document.getElementById('btnMenuMobile');
	const mainMenu = document.getElementById('mainMenu');
	if (btnMenuMobile && mainMenu) {
		btnMenuMobile.addEventListener('click', () => mainMenu.classList.toggle('show-mobile'));
	}

	// Buscador en tiempo real
	const searchForm = document.getElementById('searchForm');
	const searchInput = document.getElementById('searchInput');
	if (searchForm && searchInput) {
		const filterProducts = () => {
			const query = searchInput.value.toLowerCase().trim();
			document.querySelectorAll('.card-product').forEach((card) => {
				const name = (card.dataset.name || card.textContent).toLowerCase();
				card.style.display = name.includes(query) ? '' : 'none';
			});
		};
		searchInput.addEventListener('input', filterProducts);
		searchForm.addEventListener('submit', (e) => {
			e.preventDefault();
			filterProducts();
		});
	}

	// Buscador global en vivo desde index.html
	const searchResultsBox = document.getElementById('searchResultsBox');
	if (searchInput && searchResultsBox && currentPage === 'index.html') {
		const renderGlobalSearch = () => {
			const q = searchInput.value.toLowerCase().trim();
			if (!q) {
				searchResultsBox.style.display = 'none';
				searchResultsBox.innerHTML = '';
				return;
			}

			const allItems = [
				...FULL_CATALOG,
				...customProducts.map((p) => ({
					id: p.id,
					name: p.name,
					price: p.price,
					page: p.page,
					cat: 'Nuevo',
				})),
			];

			const matches = allItems.filter(
				(item) =>
					item.name.toLowerCase().includes(q) || item.cat.toLowerCase().includes(q)
			);

			searchResultsBox.style.display = 'block';
			if (matches.length === 0) {
				searchResultsBox.innerHTML = `<p style="font-size: 1.4rem; padding: 1rem; text-align: center;">No se encontraron productos para "<strong>${escapeHtml(q)}</strong>".</p>`;
				return;
			}

			searchResultsBox.innerHTML = matches
				.slice(0, 8)
				.map((m) => {
					const currentPrice = customPrices[m.id] !== undefined ? customPrices[m.id] : m.price;
					const safeJsName = m.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
					return `
						<div class="search-result-row">
							<div>
								<strong>${escapeHtml(m.name)}</strong>
								<span class="search-result-cat">${escapeHtml(m.cat)} · ${currentPrice} BS</span>
							</div>
							<div style="display: flex; gap: 0.8rem; align-items: center;">
								<a href="${escapeHtml(m.page)}" class="search-result-link">Ir a sección</a>
								<button type="button" class="btn-submit-order" style="padding: 0.6rem 1.2rem; font-size: 1.2rem;" onclick="addToCart('${escapeHtml(m.id)}', '${escapeHtml(safeJsName)}', ${currentPrice})">
									<i class="fa-solid fa-plus"></i> Pedir
								</button>
							</div>
						</div>
					`;
				})
				.join('');
		};

		searchInput.addEventListener('input', renderGlobalSearch);
		searchForm?.addEventListener('submit', (e) => {
			e.preventDefault();
			renderGlobalSearch();
		});
	}

	// Boletín del footer
	const btnNewsletter = document.getElementById('btnNewsletter');
	const newsletterEmail = document.getElementById('newsletterEmail');
	if (btnNewsletter && newsletterEmail) {
		btnNewsletter.addEventListener('click', () => {
			const email = newsletterEmail.value.trim();
			if (!email) {
				showToast('Ingresa un correo electrónico válido');
				return;
			}
			showToast(`¡Gracias por suscribirte, ${email}!`);
			newsletterEmail.value = '';
		});
	}

	// Carrito
	function saveCart() {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
		updateCartUI();
	}

	function addToCart(id, name, price) {
		const existingItem = cart.find((item) => item.id === id);
		if (existingItem) {
			existingItem.qty += 1;
			existingItem.price = Number(price);
		} else {
			cart.push({ id, name, price: Number(price), qty: 1 });
		}
		saveCart();
		showToast(`Agregado: ${name} (${price} BS)`);
	}

	window.addToCart = addToCart;

	function updateCartUI() {
		const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
		if (cartCountEl) cartCountEl.textContent = `(${totalItems})`;
		if (!orderTableBody) return;

		orderTableBody.innerHTML = '';
		let totalPrice = 0;

		if (cart.length === 0) {
			if (emptyCartMsg) emptyCartMsg.style.display = 'block';
		} else {
			if (emptyCartMsg) emptyCartMsg.style.display = 'none';
			cart.forEach((item, index) => {
				const subtotal = item.price * item.qty;
				totalPrice += subtotal;
				const tr = document.createElement('tr');
				tr.innerHTML = `
					<td>
						<strong>${escapeHtml(item.name)}</strong>
						<input type="hidden" name="producto_${index}" value="${escapeHtml(item.name)} x${item.qty}" />
					</td>
					<td>${item.price} BS</td>
					<td>
						<div class="qty-controls">
							<button type="button" class="no-print" onclick="changeQty(${index}, -1)">-</button>
							<span>${item.qty}</span>
							<button type="button" class="no-print" onclick="changeQty(${index}, 1)">+</button>
						</div>
					</td>
					<td><strong>${subtotal} BS</strong></td>
					<td class="no-print">
						<button type="button" class="btn-remove-item" onclick="removeItem(${index})">
							<i class="fa-solid fa-xmark"></i>
						</button>
					</td>
				`;
				orderTableBody.appendChild(tr);
			});
		}

		if (orderTotalAmount) orderTotalAmount.textContent = `${totalPrice} BS`;
	}

	window.changeQty = function (index, delta) {
		if (!cart[index]) return;
		cart[index].qty += delta;
		if (cart[index].qty <= 0) cart.splice(index, 1);
		saveCart();
	};

	window.removeItem = function (index) {
		cart.splice(index, 1);
		saveCart();
	};

	if (btnOpenCart) {
		btnOpenCart.addEventListener('click', () => {
			updateCartUI();
			orderModal.classList.add('active');
		});
	}

	document.querySelectorAll('.open-cart-link').forEach((link) => {
		link.addEventListener('click', (e) => {
			e.preventDefault();
			updateCartUI();
			orderModal.classList.add('active');
		});
	});

	if (btnCloseModal) {
		btnCloseModal.addEventListener('click', () => orderModal.classList.remove('active'));
	}

	window.addEventListener('click', (e) => {
		if (e.target === orderModal) orderModal.classList.remove('active');
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			if (orderModal) orderModal.classList.remove('active');
			const addModal = document.getElementById('addProductModal');
			if (addModal) addModal.classList.remove('active');
		}
	});

	if (btnClearCart) {
		btnClearCart.addEventListener('click', () => {
			if (cart.length === 0) return;
			if (confirm('¿Deseas vaciar todos los productos del pedido?')) {
				cart = [];
				saveCart();
			}
		});
	}

	if (btnPrintOrder) {
		btnPrintOrder.addEventListener('click', () => {
			if (cart.length === 0) {
				alert('Agrega al menos un producto antes de imprimir el pedido.');
				return;
			}
			window.print();
		});
	}

	if (orderForm) {
		orderForm.addEventListener('submit', (e) => {
			e.preventDefault();
			if (cart.length === 0) {
				alert('Tu pedido está vacío. Agrega productos desde el menú.');
				return;
			}
			const customer = document.getElementById('customerName').value;
			const tableOrPhone = document.getElementById('tableOrPhone').value;
			const orderType = document.getElementById('orderType').value;
			const orderNotes = document.getElementById('orderNotes').value;
			const total = orderTotalAmount.textContent;

			saveOrderToHistory(customer, tableOrPhone, orderType, orderNotes, cart, total);
			if (isAdmin) {
				const bar = document.getElementById('adminBar');
				if (bar) bar.remove();
			}
			applyAdminState();

			alert(
				`¡Pedido registrado y guardado en el historial!\n\nCliente: ${customer}\nMesa/Tel: ${tableOrPhone}\nTotal: ${total}\n\nSolo el Modo Admin puede ver e imprimir el historial en "Pedidos".`
			);
		});
	}

	// Inicializar
	renderCustomProducts();
	setupProducts();
	applyAdminState();
	updateCartUI();
});