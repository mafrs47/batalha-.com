const STORAGE_KEY = "fluxocaixa-pdv-state-v1";

const CLIENT_STORE_PREFIX = "fluxocaixa-pdv-client-store-v2:";
const CLOUD_BACKUP_QUEUE_KEY = "fluxocaixa-pdv-cloud-queue-v1";
const CLOUD_BACKUP_ENDPOINT_KEY = "fluxocaixa-pdv-cloud-endpoint-v1";
const CLEAN_STATE_VERSION_KEY = "fluxocaixa-pdv-clean-state-version";
const CLEAN_STATE_VERSION = "20260622-produtos-apenas";
const PASSWORD_PREFIX = "sha256$";
const PASSWORD_SALT = "fluxocaixa-v2";
const DEFAULT_PASSWORD_HASH = `${PASSWORD_PREFIX}67298b7709333eb12b2284bb4f7339e838c4b040a156836d2ffe2bb6948081d9`;

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const shortDate = new Intl.DateTimeFormat("pt-BR");
const shortTime = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
const liveTime = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const seed = {
  session: null,
  currentView: "dashboard",
  cashOpen: {
    isOpen: true,
    openedAt: new Date().toISOString(),
    closedAt: "",
    initial: 0,
    withdrawals: 0,
    supplies: 0,
    counted: 0,
    difference: 0,
    expected: 0,
  },
  cashHistory: [],
  users: [
    { id: "u1", name: "Batalha Snack Burguer Grill", companyName: "Batalha Snack Burguer Grill", email: "BATALHA", login: "BATALHA", aliases: ["cliente@loja.com", "admin@loja.com"], passwordHash: DEFAULT_PASSWORD_HASH, role: "cliente", commission: 0 },
  ],
  platformClients: [],
  clients: [],
  suppliers: [],
  employees: [],
  products: [
    { id: "p1", name: "B. Classico", barcode: "LAN001", category: "Hamburguer", cost: 12.5, price: 25, stock: 100, minStock: 10 },
    { id: "p2", name: "B. Bacon", barcode: "LAN002", category: "Hamburguer", cost: 17.5, price: 35, stock: 100, minStock: 10 },
    { id: "p3", name: "Hot Dog Simples", barcode: "LAN003", category: "Hot Dog", cost: 3.5, price: 7, stock: 100, minStock: 10 },
    { id: "p4", name: "Hot Dog Bacon", barcode: "LAN004", category: "Hot Dog", cost: 6, price: 12, stock: 100, minStock: 10 },
    { id: "p5", name: "X Burguer", barcode: "LAN005", category: "Hamburguer", cost: 6, price: 12, stock: 100, minStock: 10 },
    { id: "p6", name: "X Salada", barcode: "LAN006", category: "Hamburguer", cost: 7, price: 14, stock: 100, minStock: 10 },
    { id: "p7", name: "X Salada Especial", barcode: "LAN007", category: "Hamburguer", cost: 9, price: 18, stock: 100, minStock: 10 },
    { id: "p8", name: "X Salada Bacon", barcode: "LAN008", category: "Hamburguer", cost: 9, price: 18, stock: 100, minStock: 10 },
    { id: "p9", name: "Espeto Carne Bovina", barcode: "ESP001", category: "Espetos", cost: 10, price: 20, stock: 100, minStock: 10 },
    { id: "p10", name: "Espeto Frango", barcode: "ESP002", category: "Espetos", cost: 9, price: 18, stock: 100, minStock: 10 },
    { id: "p11", name: "Espeto Linguica", barcode: "ESP003", category: "Espetos", cost: 10, price: 20, stock: 100, minStock: 10 },
    { id: "p12", name: "Espeto Queijo Coalho", barcode: "ESP004", category: "Espetos", cost: 5, price: 10, stock: 100, minStock: 10 },
    { id: "p13", name: "Espeto Porco", barcode: "ESP005", category: "Espetos", cost: 10, price: 20, stock: 100, minStock: 10 },
    { id: "p14", name: "Kafta de Carne", barcode: "ESP006", category: "Espetos", cost: 10, price: 20, stock: 100, minStock: 10 },
    { id: "p15", name: "Pao de Alho", barcode: "ESP007", category: "Espetos", cost: 4, price: 8, stock: 100, minStock: 10 },
    { id: "p16", name: "Refri Lata", barcode: "BEB001", category: "Bebidas", cost: 4, price: 8, stock: 100, minStock: 10 },
    { id: "p17", name: "Refri 1 Litro", barcode: "BEB002", category: "Bebidas", cost: 7.5, price: 15, stock: 100, minStock: 10 },
    { id: "p18", name: "Suco Natural", barcode: "BEB003", category: "Bebidas", cost: 5, price: 10, stock: 100, minStock: 10 },
  ],
  sales: [],
  quotes: [],
  receivables: [],
  payables: [],
  stockMoves: [],
  returns: [],
  audit: [],
  platformAudit: [],
  cart: [],
  pos: { search: "", payment: "Dinheiro", attendanceType: "Balcao", tableNumber: "", travelName: "", travelAddress: "", debtorName: "", discount: 0, surcharge: 0, received: 0, delivery: false, deliveryFee: 0, pending: false },
};

function freshSale(amount, payment, minutesAgo, items) {
  const at = new Date(Date.now() - minutesAgo * 60000).toISOString();
  return { id: uid("v"), at, userId: "u1", clientId: "", payment, status: "Concluida", discount: 0, surcharge: 0, total: amount, cost: amount * 0.58, items };
}

seed.sales = [
];

const STORE_KEYS = ["cashOpen", "cashHistory", "clients", "suppliers", "employees", "products", "sales", "quotes", "receivables", "payables", "stockMoves", "returns", "audit", "cart", "pos"];

let state = loadState();
let clockTimer = null;

function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function clientStoreKey(clientId) {
  return `${CLIENT_STORE_PREFIX}${clientId}`;
}

function readJson(key, fallback = null) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function operationalSnapshot() {
  return Object.fromEntries(STORE_KEYS.map((key) => [key, structuredClone(state[key])]));
}

function readClientStore(clientId) {
  return readJson(clientStoreKey(clientId));
}

function writeClientStore(clientId, store) {
  writeJson(clientStoreKey(clientId), store);
}

function stripClientStore(client) {
  const { storeData, password, plainPassword, ...safe } = client;
  return safe;
}

function platformStateForStorage() {
  const snapshot = structuredClone(state);
  if (state.session?.platformClientId) STORE_KEYS.forEach((key) => delete snapshot[key]);
  snapshot.platformClients = (snapshot.platformClients || []).map(stripClientStore);
  snapshot.users = (snapshot.users || []).map(({ password, ...user }) => user);
  return snapshot;
}

function buildFullBackupPayload() {
  syncActiveClientStore();
  const platform = platformStateForStorage();
  const clientStores = (state.platformClients || []).map((client) => ({
    id: client.id,
    storeName: client.storeName,
    data: readClientStore(client.id) || (state.session?.platformClientId === client.id ? operationalSnapshot() : createClientStore(false)),
  }));
  return { version: 2, exportedAt: new Date().toISOString(), platform, clientStores };
}

function cloudEndpoint() {
  return localStorage.getItem(CLOUD_BACKUP_ENDPOINT_KEY) || "";
}

function queueCloudBackup(payload) {
  writeJson(CLOUD_BACKUP_QUEUE_KEY, { queuedAt: new Date().toISOString(), payload });
}

async function sendCloudBackup(reason = "manual") {
  const payload = buildFullBackupPayload();
  payload.reason = reason;
  const endpoint = cloudEndpoint();
  if (!endpoint) {
    queueCloudBackup(payload);
    return { ok: false, configured: false };
  }
  if (!navigator.onLine) {
    queueCloudBackup(payload);
    return { ok: false, offline: true };
  }
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    localStorage.removeItem(CLOUD_BACKUP_QUEUE_KEY);
    localStorage.setItem("fluxocaixa-pdv-cloud-last-ok", new Date().toISOString());
    return { ok: true };
  } catch (error) {
    queueCloudBackup(payload);
    return { ok: false, error };
  }
}

async function runManualBackup() {
  const payload = buildFullBackupPayload();
  download(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }), `backup-fluxocaixa-${todayKey()}.json`);
  saveState("Backup manual", "Arquivo local gerado");
  showMessage("Backup gerado", "Backup local gerado com sucesso.", "success");
}

function randomPassword(length = 8) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function hashPasswordSync(value) {
  const text = `${String(value)}|${PASSWORD_SALT}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `local$${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

async function hashPassword(value) {
  const text = `${String(value)}|${PASSWORD_SALT}`;
  if (window.crypto?.subtle && window.TextEncoder) {
    const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return `${PASSWORD_PREFIX}${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }
  return hashPasswordSync(value);
}

async function verifyPasswordInput(input, record) {
  const stored = record?.passwordHash || record?.password || "";
  if (!input || !stored) return false;
  if (stored === DEFAULT_PASSWORD_HASH && String(input) === "BATALHA2026") return true;
  if (String(stored).startsWith(PASSWORD_PREFIX)) return await hashPassword(input) === stored;
  if (String(stored).startsWith("local$")) return hashPasswordSync(input) === stored;
  return String(record.password || "") === String(input);
}

async function protectRecordPassword(record, plainPassword) {
  if (!plainPassword) return;
  record.passwordHash = await hashPassword(plainPassword);
  delete record.password;
}

function loadState() {
  const saved = readJson(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(CLEAN_STATE_VERSION_KEY, CLEAN_STATE_VERSION);
    return normalizeState(structuredClone(seed));
  }
  const shouldClean = localStorage.getItem(CLEAN_STATE_VERSION_KEY) !== CLEAN_STATE_VERSION;
  const merged = normalizeState({ ...structuredClone(seed), ...saved });
  if (!shouldClean) return merged;
  const cleaned = cleanOperationalData(merged);
  localStorage.setItem(CLEAN_STATE_VERSION_KEY, CLEAN_STATE_VERSION);
  writeJson(STORAGE_KEY, cleaned);
  return cleaned;
}

function createClientStore(withDemoData = false) {
  const base = structuredClone(seed);
  if (withDemoData) {
    return Object.fromEntries(STORE_KEYS.map((key) => [key, structuredClone(base[key])]));
  }
  return {
    cashOpen: { isOpen: true, openedAt: new Date().toISOString(), closedAt: "", initial: 0, withdrawals: 0, supplies: 0, counted: 0, difference: 0, expected: 0 },
    cashHistory: [],
    clients: [],
    suppliers: [],
    employees: [],
    products: [],
    sales: [],
    quotes: [],
    receivables: [],
    payables: [],
    stockMoves: [],
    returns: [],
    audit: [],
    cart: [],
    pos: structuredClone(seed.pos),
  };
}

function hasOldDemoProducts(products) {
  if (!Array.isArray(products)) return true;
  if (!products.length) return true;
  const names = products.map((product) => normalizeLogin(product.name || ""));
  return ["cafe especial 500g", "acucar cristal 1kg", "agua mineral 500ml", "sabonete neutro", "detergente limao"].some((name) => names.includes(name));
}

function applySnackMenuProducts(data) {
  if (hasOldDemoProducts(data.products)) {
    data.products = structuredClone(seed.products);
    data.cart = [];
    data.stockMoves = [];
    return data;
  }
  const currentBarcodes = new Set((data.products || []).map((product) => product.barcode));
  const missingProducts = seed.products.filter((product) => !currentBarcodes.has(product.barcode));
  if (missingProducts.length) {
    data.products = [...(data.products || []), ...structuredClone(missingProducts)];
  }
  return data;
}

function cleanOperationalData(data) {
  data.cashOpen = { isOpen: true, openedAt: new Date().toISOString(), closedAt: "", initial: 0, withdrawals: 0, supplies: 0, counted: 0, difference: 0, expected: 0 };
  data.cashHistory = [];
  data.sales = [];
  data.quotes = [];
  data.receivables = [];
  data.payables = [];
  data.stockMoves = [];
  data.returns = [];
  data.audit = [];
  data.clients = [];
  data.suppliers = [];
  data.employees = [];
  data.cart = [];
  data.pos = structuredClone(seed.pos);
  data.currentView = "dashboard";
  return applySnackMenuProducts(data);
}

function syncActiveClientStore() {
  const clientId = state.session?.platformClientId;
  if (!clientId) return;
  const client = (state.platformClients || []).find((item) => item.id === clientId);
  if (!client) return;
  writeClientStore(clientId, operationalSnapshot());
  delete client.storeData;
}

function loadClientStore(clientId) {
  const client = (state.platformClients || []).find((item) => item.id === clientId);
  if (!client) return;
  const separatedStore = readClientStore(clientId);
  const store = separatedStore || client.storeData || createClientStore(false);
  writeClientStore(clientId, store);
  delete client.storeData;
  STORE_KEYS.forEach((key) => {
    state[key] = structuredClone(store[key] ?? createClientStore(false)[key]);
  });
}

function normalizeState(data) {
  const baseUsers = structuredClone(seed.users);
  const customUsers = Array.isArray(data.users) ? data.users.filter((user) => !["u1", "u2"].includes(user.id)) : [];
  data.users = [...baseUsers, ...customUsers];
  data.users = data.users.map((user) => user.id === "u1" ? { ...user, name: "Batalha Snack Burguer Grill", companyName: "Batalha Snack Burguer Grill" } : user);
  data.platformClients = Array.isArray(data.platformClients) ? data.platformClients : structuredClone(seed.platformClients);
  data.platformAudit = Array.isArray(data.platformAudit) ? data.platformAudit : structuredClone(seed.platformAudit);
  data.platformClients = data.platformClients.map((client, index) => {
    const id = client.id || uid("pc");
    const existingStore = readClientStore(id);
    const migratedStore = existingStore || client.storeData;
    if (migratedStore) writeClientStore(id, migratedStore);
    const normalizedClient = {
      ...client,
      id,
      login: client.login || client.email || `cliente${index + 1}@pdv.com`,
      passwordHash: client.passwordHash || (client.password ? hashPasswordSync(client.password) : ""),
      plan: client.plan === "Vitalicio" ? "Vitalicio" : "Mensal",
      monthly: client.plan === "Vitalicio" ? 300 : 50,
      status: client.status === "Bloqueado" ? "Bloqueado" : "Ativo",
      users: "Ilimitado",
    };
    if (!readClientStore(id)) writeClientStore(id, createClientStore(false));
    return stripClientStore(normalizedClient);
  });
  data.cashHistory = Array.isArray(data.cashHistory) ? data.cashHistory : structuredClone(seed.cashHistory);
  data.cashOpen = { ...structuredClone(seed.cashOpen), ...(data.cashOpen || {}) };
  data.pos = { ...structuredClone(seed.pos), ...(data.pos || {}) };
  if (data.pos.attendanceType === "Viagem") data.pos.attendanceType = "Entrega";
  if (data.pos.payment === "Pendente") data.pos.payment = "Dinheiro";
  if (data.pos.attendanceType === "Pendente") {
    data.pos.attendanceType = "Balcao";
    data.pos.debtorName = "";
  }
  if (Array.isArray(data.sales)) {
    data.sales = data.sales.map((sale) => sale.attendanceType === "Viagem" ? { ...sale, attendanceType: "Entrega" } : sale);
  }
  if (data.session?.id && !data.users.some((user) => user.id === data.session.id)) {
    data.session = null;
  }
  if (data.session?.platformClientId) {
    const activeClient = data.platformClients.find((client) => client.id === data.session.platformClientId);
    const activeStore = activeClient ? readClientStore(activeClient.id) : null;
    if (activeStore) {
      STORE_KEYS.forEach((key) => {
        data[key] = structuredClone(activeStore[key]);
      });
    }
  }
  return applySnackMenuProducts(data);
}

function userMatchesLogin(user, normalizedLogin) {
  const logins = [user.email, user.login, ...(user.aliases || [])].map(normalizeLogin);
  return logins.includes(normalizedLogin);
}

function saveState(action, detail) {
  if (action && state.session) {
    state.audit.unshift({ id: uid("a"), at: new Date().toISOString(), userId: state.session.id, action, detail });
  }
  syncActiveClientStore();
  writeJson(STORAGE_KEY, platformStateForStorage());
}

function $(selector, root = document) {
  return root.querySelector(selector);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function isToday(iso) {
  return todayKey(new Date(iso)) === todayKey();
}

function currentUser() {
  return state.users.find((user) => user.id === state.session?.id);
}

function canAdmin() {
  return false;
}

function roleLabel() {
  return "Sistema da loja";
}

function displayCompanyName() {
  const platformClient = (state.platformClients || []).find((client) => client.id === state.session?.platformClientId);
  const name = platformClient?.storeName || currentUser()?.companyName || currentUser()?.name || "Batalha Snack Burguer Grill";
  return name;
}

function availableNavItems() {
  return [
    ["dashboard", "Dashboard da loja", "Inicio"],
    ["pos", "Caixa / PDV", "Venda"],
    ["sales", "Vendas", "Historico"],
    ["cash", "Caixa", "Dinheiro"],
    ["stock", "Estoque", "Produtos"],
  ];
}

function canAccessView(view) {
  return availableNavItems().some(([id]) => id === view);
}

function ensureAllowedView() {
  if (!canAccessView(state.currentView)) {
    state.currentView = "dashboard";
  }
}

function productById(id) {
  return state.products.find((item) => item.id === id);
}

function clientById(id) {
  return state.clients.find((item) => item.id === id);
}

function attendanceLabel(source = {}) {
  const type = source.attendanceType || "Balcao";
  if (type === "Mesa") return source.tableNumber ? `Mesa ${source.tableNumber}` : "Mesa";
  if (type === "Entrega") {
    const name = source.travelName || "Entrega";
    return source.travelAddress ? `${name} - ${source.travelAddress}` : name;
  }
  if (type === "Retirada") return source.travelName ? `Retirada - ${source.travelName}` : "Retirada";
  return "Balcao";
}

function saleCustomerName(sale) {
  return attendanceLabel(sale || {});
}

function userById(id) {
  return state.users.find((item) => item.id === id);
}

function daysUntilDue(due) {
  if (!due) return Infinity;
  const parsedDue = parseDueDate(due);
  if (!parsedDue) return Infinity;
  const today = new Date(todayKey());
  return Math.ceil((parsedDue - today) / 86400000);
}

function parseDueDate(value) {
  if (!value) return null;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [day, month, year] = value.split("/");
    return new Date(`${year}-${month}-${day}T00:00:00`);
  }
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function normalizeLogin(value) {
  return String(value || "").trim().toLowerCase();
}

function platformClientExpiry(client) {
  if (!client || client.plan === "Vitalicio") return { label: "Vitalicio", className: "good", days: Infinity, expired: false, warning: false };
  const days = daysUntilDue(client.due);
  if (days < 0) return { label: `Vencido ha ${Math.abs(days)} dia(s)`, className: "danger", days, expired: true, warning: false };
  if (days === 0) return { label: "Vence hoje", className: "danger", days, expired: false, warning: true };
  if (days <= 5) return { label: `Vence em ${days} dia(s)`, className: "warn", days, expired: false, warning: true };
  return { label: `Faltam ${days} dia(s)`, className: "good", days, expired: false, warning: false };
}

function saleSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.qty * item.price - (item.itemDiscount || 0) + (item.itemSurcharge || 0), 0);
}

function saleTotal() {
  const deliveryFee = state.pos?.attendanceType === "Entrega" && state.pos?.delivery ? Number(state.pos.deliveryFee || 0) : 0;
  return Math.max(0, saleSubtotal() - Number(state.pos.discount || 0) + Number(state.pos.surcharge || 0) + deliveryFee);
}

function saleChange() {
  return Math.max(0, Number(state.pos.received || 0) - saleTotal());
}

function render() {
  const app = $("#app");
  if (!state.session) {
    document.body.classList.remove("pos-mode");
    app.innerHTML = renderLogin();
    bindLogin();
    return;
  }
  ensureAllowedView();
  document.body.classList.toggle("pos-mode", state.currentView === "pos" && !canAdmin());
  app.innerHTML = `
    <div class="app-shell">
      ${renderSidebar()}
      <main class="main">
        <header class="topbar">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="btn icon mobile-menu" data-toggle-menu title="Menu">Menu</button>
            <div>
              <strong class="company-title">${escapeHtml(displayCompanyName())}</strong>
              <div class="muted" style="font-size:12px">${roleLabel()} - ${navigator.onLine ? "Online" : "Offline"}</div>
            </div>
          </div>
          <div class="top-actions">
            <span class="badge">${roleLabel()}</span>
            <span class="badge ${state.cashOpen.isOpen ? "good" : "danger"}">${state.cashOpen.isOpen ? "Caixa aberto" : "Caixa fechado"}</span>
            <button class="btn ghost" data-backup>Backup</button>
            <button class="btn ghost" data-logout>Sair</button>
          </div>
        </header>
        <section class="content ${state.currentView === "pos" && !canAdmin() ? "pos-screen" : ""}">${renderView()}</section>
      </main>
    </div>
    <div id="modal-root"></div>
  `;
  bindApp();
}

function renderLogin() {
  return `
    <section class="login-shell">
      <div class="login-frame">
        <div class="login-brand">
          <div class="login-logo-row">
            <span class="login-logo">F</span>
            <div>
              <strong>FluxoCaixa</strong>
              <small>PDV Online</small>
            </div>
          </div>
          <div class="login-copy">
            <span class="eyebrow">Sistema PDV</span>
            <h1>PDV rapido para sua loja.</h1>
            <p>Venda, controle estoque e acompanhe o caixa em uma tela simples.</p>
          </div>
          <div class="login-preview" aria-hidden="true">
            <div class="preview-header"><span></span><span></span><span></span></div>
            <div class="preview-total"></div>
            <div class="preview-grid">
              <span></span><span></span><span></span><span></span>
            </div>
            <div class="preview-line"></div>
          </div>
          <div class="login-tags">
            <span>Caixa</span>
            <span>Estoque</span>
            <span>Vendas</span>
          </div>
        </div>
        <div class="login-panel">
          <form class="login-box clean-login" id="login-form" autocomplete="off">
            <span class="eyebrow">Acesso seguro</span>
            <h2>Entrar</h2>
            <label class="field"><span>Login</span><input name="pdv_login" type="text" value="" placeholder="Digite seu login" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
            <label class="field"><span>Senha</span><input name="pdv_password" type="password" value="" placeholder="Digite sua senha" autocomplete="new-password"></label>
            <button class="btn primary login-submit" type="submit">Entrar no sistema</button>
          </form>
        </div>
      </div>
    </section>
  `;
}

function renderSidebar() {
  const items = availableNavItems();
  const logo = `<svg class="brand-logo" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="brandLogoGradient" x1="4" y1="4" x2="44" y2="44"><stop stop-color="#2dd4bf"></stop><stop offset="1" stop-color="#2563eb"></stop></linearGradient></defs><rect x="4" y="4" width="40" height="40" rx="12"></rect><path d="M16 32V15h18v5H22v4h10v5H22v3h-6z"></path><circle cx="34" cy="32" r="3"></circle></svg>`;
  return `
    <aside class="sidebar" id="sidebar">
      <div class="brand"><span class="brand-mark">${logo}</span> FluxoCaixa</div>
      <div class="role-box">
        <span class="role-pill user">${roleLabel()}</span>
        <strong>PDV principal</strong>
        <small>Operacao completa da loja</small>
      </div>
      <nav class="nav">
        ${items.map(([id, label, icon]) => `<button class="${state.currentView === id ? "active" : ""}" data-view="${id}"><span class="nav-icon">${icon}</span><span class="nav-label">${label}</span></button>`).join("")}
      </nav>
      <div class="sidebar-footer">
        <strong>Modo offline ativo</strong><br>
        Dados operacionais desta loja.
      </div>
    </aside>
  `;
}

function renderView() {
  const views = {
    dashboard: renderDashboard,
    platformClients: renderPlatformClients,
    platformPlans: renderPlatformPlans,
    pos: renderPos,
    sales: renderSales,
    stock: renderStock,
    cash: renderCash,
    people: renderPeople,
    finance: renderFinance,
    quotes: renderQuotes,
    audit: renderAudit,
  };
  if (!canAccessView(state.currentView)) return renderLockedView();
  return (views[state.currentView] || renderDashboard)();
}

function dailySales() {
  return state.sales.filter((sale) => isToday(sale.paidAt || sale.at) && isPaidSale(sale));
}

function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfWeek(date = new Date()) {
  const start = startOfLocalDay(date);
  const day = start.getDay() || 7;
  start.setDate(start.getDate() - day + 1);
  return start;
}

function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function salesBetween(start, end = new Date()) {
  const startTime = start instanceof Date ? start.getTime() : new Date(start).getTime();
  const endTime = end instanceof Date ? end.getTime() : new Date(end).getTime();
  return state.sales.filter((sale) => {
    const saleTime = new Date(sale.paidAt || sale.at).getTime();
    return isPaidSale(sale) && saleTime >= startTime && saleTime <= endTime;
  });
}

function periodRevenue(sales) {
  return sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
}

function isPaidSale(sale) {
  return sale && sale.status !== "Cancelada" && !isOpenOrder(sale);
}

function isOpenOrder(sale) {
  return sale && (sale.status === "Comanda aberta" || sale.status === "Mesa aberta");
}

function renderDashboard() {
  if (canAdmin()) return renderPlatformDashboard();
  const today = dailySales();
  const revenue = today.reduce((sum, sale) => sum + sale.total, 0);
  const cost = today.reduce((sum, sale) => sum + sale.cost, 0);
  const expenses = state.payables.filter((item) => item.status === "Pago").reduce((sum, item) => sum + item.value, 0);
  const low = state.products.filter((product) => product.stock <= product.minStock);
  const weekRevenue = periodRevenue(salesBetween(startOfWeek()));
  const monthRevenue = periodRevenue(salesBetween(startOfMonth()));
  const openOrders = state.sales.filter(isOpenOrder);
  const byPayment = groupSum(today, "payment");
  const productRanking = {};
  today.forEach((sale) => sale.items.forEach((item) => {
    productRanking[item.name] = (productRanking[item.name] || 0) + Number(item.qty || 0);
  }));
  return `
    <div class="view-title">
      <div><span class="eyebrow">Resumo operacional</span><h1>Dashboard</h1><p class="muted">Vendas, estoque baixo, caixa e financeiro no mesmo painel.</p></div>
      <button class="btn primary" data-view="pos">Nova venda</button>
    </div>
    <div class="grid cols-4">
      ${metric("Faturamento hoje", money.format(revenue), "Vendas concluidas no dia")}
      ${metric("Lucro estimado", money.format(revenue - cost), "Antes das despesas")}
      ${metric("Lucro real", money.format(revenue - cost - expenses), "Considera despesas pagas")}
      ${metric("Estoque baixo", low.length, "Produtos no limite minimo")}
    </div>
    <div class="dashboard-charts">
      <section class="panel dashboard-chart-wide">
        <div class="panel-head"><h2>Movimento da semana</h2><span class="badge good">${money.format(weekRevenue)}</span></div>
        ${weekChart()}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Formas de pagamento</h2><span class="badge">${today.length} vendas</span></div>
        ${bars(byPayment, "R$")}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Mais vendidos</h2><span class="badge warn">Hoje</span></div>
        ${bars(productRanking, "un")}
      </section>
    </div>
    <div class="grid cols-2">
      <section class="panel">
        <div class="panel-head"><h2>Produtos em alerta</h2><span class="badge warn">Reposicao</span></div>
        ${renderProductTable(low.slice(0, 5))}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Comandas abertas</h2><button class="btn ghost" data-view="sales">Dar baixa</button></div>
        ${openOrders.length ? renderSalesTable(openOrders.slice(0, 5)) : `<div class="notice">Nenhuma comanda aberta agora.</div>`}
      </section>
    </div>
    <div class="grid cols-3">
      ${metric("Semana", money.format(weekRevenue), "Vendas reais da semana")}
      ${metric("Mes", money.format(monthRevenue), "Vendas reais do mes")}
      ${metric("Dinheiro em caixa", money.format(cashExpected()), "Inclui sangria e suprimento")}
    </div>
    <section class="panel">
      <div class="panel-head"><h2>Ultimas vendas</h2><button class="btn ghost" data-view="sales">Ver historico</button></div>
      ${renderSalesTable(state.sales.slice(0, 5))}
    </section>
  `;
}

function metric(label, value, caption) {
  return `<article class="card metric"><span>${label}</span><strong>${value}</strong><small class="muted">${caption}</small></article>`;
}

function weekChart() {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const dayStart = startOfLocalDay(date);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);
    const total = periodRevenue(salesBetween(dayStart, dayEnd));
    return {
      label: new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(date).replace(".", ""),
      total,
    };
  });
  const max = Math.max(1, ...days.map((day) => day.total));
  return `
    <div class="week-chart">
      ${days.map((day) => `
        <div class="week-bar">
          <strong>${money.format(day.total)}</strong>
          <div class="week-track"><span style="height:${Math.max(7, (day.total / max) * 100)}%"></span></div>
          <small>${escapeHtml(day.label)}</small>
        </div>
      `).join("")}
    </div>
  `;
}

function renderPlatformDashboard() {
  const clients = state.platformClients || [];
  const active = clients.filter((client) => client.status === "Ativo");
  const blocked = clients.filter((client) => client.status === "Bloqueado");
  const monthly = active.reduce((sum, client) => sum + Number(client.monthly || 0), 0);
  return `
    <div class="view-title">
      <div><span class="eyebrow">Administrador do sistema</span><h1>Painel comercial</h1><p class="muted">Cadastre e acompanhe os clientes/lojas para quem voce vai vender o PDV.</p></div>
      <button class="btn primary" data-platform-client-form>Novo cliente PDV</button>
    </div>
    <div class="grid cols-4">
      ${metric("Clientes cadastrados", clients.length, "Lojas usando ou testando o PDV")}
      ${metric("Clientes ativos", active.length, "Assinaturas liberadas")}
      ${metric("Bloqueados", blocked.length, "Clientes sem acesso")}
      ${metric("Mensalidade ativa", money.format(monthly), "Receita recorrente prevista")}
    </div>
    <div class="grid cols-2">
      <section class="panel">
        <div class="panel-head"><h2>Clientes recentes</h2><button class="btn ghost" data-view="platformClients">Ver todos</button></div>
        ${renderPlatformClientsTable(clients.slice(0, 5))}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Status da carteira</h2><span class="badge">${clients.length} clientes</span></div>
        <div class="chart-bars">
          ${statusBar("Ativos", active.length, clients.length, "good")}
          ${statusBar("Bloqueados", blocked.length, clients.length, "danger")}
        </div>
      </section>
    </div>
  `;
}

function statusBar(label, value, total) {
  const percent = total ? Math.max(5, (value / total) * 100) : 0;
  return `<div class="bar"><strong>${label}</strong><div class="bar-track"><div class="bar-fill" style="width:${percent}%"></div></div><span>${value}</span></div>`;
}

function renderUserDashboard() {
  const userSales = state.sales.filter((sale) => isToday(sale.paidAt || sale.at) && isPaidSale(sale));
  const revenue = userSales.reduce((sum, sale) => sum + sale.total, 0);
  const cash = userSales.filter((sale) => sale.payment === "Dinheiro").reduce((sum, sale) => sum + sale.total, 0);
  const low = state.products.filter((product) => product.stock <= product.minStock);
  return `
    <section class="client-hero">
      <div>
        <span class="eyebrow">Sistema da loja</span>
        <h1>Dashboard da loja</h1>
        <p>Painel organizado para vender rapido, acompanhar caixa e controlar estoque.</p>
      </div>
      <div class="hero-actions">
        <button class="btn primary" data-view="pos">Nova venda</button>
        <button class="btn ghost" data-view="stock">Estoque</button>
      </div>
    </section>
    <div class="client-summary">
      ${metric("Faturamento hoje", money.format(revenue), "Vendas concluidas no dia")}
      ${metric("Vendas", userSales.length, "Tickets realizados")}
      ${metric("Dinheiro no caixa", money.format(cash), "Recebido em especie")}
      ${metric("Estoque baixo", low.length, "Produtos para repor")}
    </div>
    <div class="client-workspace">
      <section class="panel quick-panel">
        <div class="panel-head"><h2>Acoes rapidas</h2><span class="badge good">Cliente PDV</span></div>
        <div class="quick-action-grid">
          <button class="quick-card primary-action" data-view="pos"><strong>Abrir caixa</strong><span>Iniciar uma venda agora</span></button>
          <button class="quick-card" data-view="sales"><strong>Vendas</strong><span>Historico e recibos</span></button>
          <button class="quick-card" data-view="stock"><strong>Estoque</strong><span>Produtos e alertas</span></button>
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Ultimas vendas</h2><button class="btn ghost" data-view="sales">Ver tudo</button></div>
        ${renderSalesTable(userSales.slice(0, 5))}
      </section>
    </div>
  `;
}

function renderLockedView() {
  return `
    <section class="panel locked-view">
      <span class="role-pill user">Acesso restrito</span>
      <h1>Esta area pertence a outro perfil</h1>
      <p class="muted">O cliente PDV usa vendas, estoque e caixa da propria loja.</p>
      <button class="btn primary" data-view="dashboard">Voltar ao painel</button>
    </section>
  `;
}

function renderPlatformClients() {
  return `
    <div class="view-title">
      <div><span class="eyebrow">Clientes do sistema</span><h1>Clientes do PDV</h1><p class="muted">Cadastre as lojas para quem voce vende o sistema, controle plano, vencimento, status e acesso.</p></div>
      <button class="btn primary" data-platform-client-form>Novo cliente PDV</button>
    </div>
    <section class="panel">
      <div class="panel-head"><h2>Lojas cadastradas</h2><button class="btn ghost" data-export-platform-clients>Exportar clientes</button></div>
      ${renderPlatformClientsTable(state.platformClients || [])}
    </section>
  `;
}

function renderPlatformClientsTable(clients) {
  if (!clients.length) return `<div class="notice">Nenhum cliente do PDV cadastrado.</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Loja cliente</th><th>Responsavel</th><th>Contato</th><th>Login</th><th>Acesso</th><th>Plano</th><th>Status</th><th>Expiracao</th><th>Valor</th><th>Acoes</th></tr></thead>
        <tbody>
          ${clients.map((client) => {
            const expiry = platformClientExpiry(client);
            return `
              <tr>
                <td><strong>${escapeHtml(client.storeName)}</strong><br><small class="muted">${escapeHtml(client.city || "")}</small></td>
                <td>${escapeHtml(client.owner)}</td>
                <td>${escapeHtml(client.phone)}<br><small class="muted">${escapeHtml(client.email)}</small></td>
                <td><strong>${escapeHtml(client.login)}</strong></td>
                <td><span class="badge good">Protegido</span></td>
                <td>${escapeHtml(client.plan)}</td>
                <td><span class="badge ${client.status === "Ativo" ? "good" : "danger"}">${escapeHtml(client.status)}</span></td>
                <td><span class="badge ${expiry.className}">${expiry.label}</span>${client.plan !== "Vitalicio" ? `<br><small class="muted">${shortDate.format(parseDueDate(client.due) || new Date())}</small>` : ""}</td>
                <td>${money.format(Number(client.monthly || 0))}</td>
                <td class="row-actions">
                  <button class="btn ghost" data-platform-client-form="${client.id}">Editar</button>
                  <button class="btn ghost" data-platform-renew="${client.id}">Renovar 31 dias</button>
                  <button class="btn ghost" data-platform-whatsapp="${client.id}">WhatsApp</button>
                  <button class="btn danger" data-platform-status="${client.id}">${client.status === "Bloqueado" ? "Ativar" : "Bloquear"}</button>
                  <button class="btn danger" data-platform-delete="${client.id}">Excluir</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderPlatformPlans() {
  const plans = [
    ["Mensal", "Acesso ao PDV completo com cobranca mensal", 50],
    ["Vitalicio", "Acesso ao PDV completo pago uma unica vez", 300],
  ];
  return `
    <div class="view-title">
      <div><span class="eyebrow">Comercial</span><h1>Planos e acessos</h1><p class="muted">Use estes planos ao cadastrar clientes que compram o PDV.</p></div>
      <button class="btn primary" data-platform-client-form>Novo cliente</button>
    </div>
    <div class="grid cols-3">
      ${plans.map(([name, text, price]) => `
        <article class="card metric">
          <span>${name}</span>
          <strong>${money.format(price)}</strong>
          <small class="muted">${text}</small>
        </article>
      `).join("")}
    </div>
    <section class="panel">
      <div class="panel-head"><h2>Acessos dos clientes</h2></div>
      ${simpleTable(["Cliente", "Plano", "Usuarios", "Status", "Vencimento"], (state.platformClients || []).map((client) => [client.storeName, client.plan, client.users, client.status, shortDate.format(new Date(client.due))]))}
    </section>
  `;
}

function renderPos() {
  const products = state.products.filter((product) => {
    const term = state.pos.search.toLowerCase();
    return !term || product.name.toLowerCase().includes(term) || product.barcode.includes(term);
  });
  const isCashPayment = state.pos.payment === "Dinheiro";
  const optionalPaymentTypes = ["Mesa", "Entrega", "Retirada"];
  const hasOptionalPayment = optionalPaymentTypes.includes(state.pos.attendanceType);
  const isPaidNow = hasOptionalPayment && (state.pos.payment !== "Dinheiro" || Number(state.pos.received || 0) >= saleTotal());
  return `
    <section class="classic-pos">
      <header class="classic-top">
        <div class="classic-status ${state.cashOpen.isOpen ? "open" : "closed"}">${state.cashOpen.isOpen ? "Caixa aberto" : "Caixa fechado"}</div>
        <div class="classic-meta">
          <label><span>Data venda</span><input value="${todayKey()}" readonly></label>
          <label><span>Atendimento</span><input value="${escapeHtml(attendanceLabel(state.pos).toUpperCase())}" readonly></label>
        </div>
        <div class="classic-clock" data-live-clock>${liveTime.format(new Date())}</div>
      </header>

      <div class="classic-layout">
        <section class="classic-left">
          <div class="classic-product-banner">
            <div class="classic-qty"><span>Qtd</span><strong>${state.cart.reduce((sum, item) => sum + Number(item.qty || 0), 0) || 1}</strong></div>
            <div class="classic-description">
              <span>Descricao</span>
              <strong>${escapeHtml(state.cart[0]?.name || "ADICIONE UM PRODUTO")}</strong>
            </div>
          </div>

          <div class="classic-entry">
            <label class="classic-barcode"><span>Codigo Barras</span><input id="product-search" placeholder="Digite nome, codigo ou use leitor" value="${escapeHtml(state.pos.search)}" autofocus></label>
            <button class="classic-code-btn" data-barcode>Adicionar</button>
          </div>

          <div class="classic-products">
            ${products.map((product) => `
              <button class="classic-product" data-add-product="${product.id}">
                <strong>${escapeHtml(product.name)}</strong>
                <span>${product.barcode}</span>
                <b>${money.format(product.price)}</b>
              </button>
            `).join("")}
          </div>

          <div class="classic-payment">
            <label><span>Forma Pgto</span><select id="sale-payment">${["Dinheiro", "Pix", "Cartao"].map((payment) => `<option ${state.pos.payment === payment ? "selected" : ""}>${payment}</option>`).join("")}</select></label>
            <label><span>Desconto</span><input id="sale-discount" type="number" min="0" step="0.01" value="${state.pos.discount}"></label>
            <label><span>Acrescimo</span><input id="sale-surcharge" type="number" min="0" step="0.01" value="${state.pos.surcharge}"></label>
          </div>
          <div class="classic-attendance">
            <span>Atendimento</span>
            <div class="classic-attendance-options">
              ${[["Mesa", "Mesa"], ["Entrega", "Entrega"], ["Retirada", "Retirada"]].map(([value, label]) => `
                <button type="button" class="${state.pos.attendanceType === value ? "active" : ""}" data-attendance-type="${value}">${label}</button>
              `).join("")}
            </div>
            ${state.pos.attendanceType === "Mesa" ? `
              <label><span>Numero da mesa (opcional)</span><input id="table-number" value="${escapeHtml(state.pos.tableNumber || "")}" placeholder="Ex: 4"></label>
            ` : ""}
            ${state.pos.attendanceType === "Entrega" ? `
              <div class="classic-attendance-grid">
                <label><span>Nome da pessoa (opcional)</span><input id="travel-name" value="${escapeHtml(state.pos.travelName || "")}" placeholder="Nome"></label>
                <label><span>Endereco (opcional)</span><input id="travel-address" value="${escapeHtml(state.pos.travelAddress || "")}" placeholder="Rua, numero, bairro"></label>
              </div>
            ` : ""}
            ${state.pos.attendanceType === "Retirada" ? `
              <label><span>Nome da pessoa (opcional)</span><input id="travel-name" value="${escapeHtml(state.pos.travelName || "")}" placeholder="Nome para retirada"></label>
            ` : ""}
          </div>
          ${state.pos.attendanceType === "Entrega" ? `
            <div class="classic-delivery">
              <button class="${state.pos.delivery ? "active" : ""}" data-delivery-toggle type="button">${state.pos.delivery ? "Entrega" : "Sem entrega"}</button>
              ${state.pos.delivery ? `
                <div class="delivery-fields delivery-fee-only">
                  <input id="delivery-fee" type="number" min="0" step="0.01" placeholder="Taxa" value="${state.pos.deliveryFee || ""}">
                </div>
              ` : `<span>Taxa R$ 0,00</span>`}
            </div>
          ` : ""}
        </section>

        <section class="classic-right">
          <div class="classic-grid-title">Itens da venda</div>
          <div class="classic-items-table">
            <table>
              <thead><tr><th>Cod</th><th>Descricao</th><th>Qtd</th><th>Un</th><th>Total</th><th></th></tr></thead>
              <tbody>
                ${state.cart.length ? state.cart.map(renderClassicCartRow).join("") : `<tr><td colspan="6" class="classic-empty">Nenhum item na venda</td></tr>`}
              </tbody>
            </table>
          </div>

          <div class="classic-totals">
            <div class="classic-liquid">
              <span>Total liquido</span>
              <strong>${money.format(saleTotal())}</strong>
            </div>
            <div class="classic-paid">
              <label><span>Total pago</span><input id="sale-received" type="number" min="0" step="0.01" value="${state.pos.received || ""}" placeholder="${hasOptionalPayment ? "Opcional" : "0,00"}" ${!isCashPayment ? "disabled" : ""}></label>
              <div class="classic-change"><span>Troco</span><strong id="change-value">${isCashPayment ? money.format(saleChange()) : money.format(0)}</strong></div>
            </div>
          </div>
        </section>
      </div>

      <footer class="classic-footer">
        <div class="classic-actions">
          <button class="btn ghost" data-open-cash>${state.cashOpen.isOpen ? "Fechar caixa" : "Abrir caixa"}</button>
          <button class="btn danger" data-clear-cart>Limpar venda</button>
          <button class="btn primary" data-finish-sale ${!state.cart.length || !state.cashOpen.isOpen ? "disabled" : ""}>${hasOptionalPayment && !isPaidNow ? "Gerar comanda" : "Finalizar venda"}</button>
        </div>
      </footer>
    </section>
  `;
}

function renderClassicCartRow(item) {
  return `
    <tr>
      <td>${escapeHtml(productById(item.productId)?.barcode || item.productId)}</td>
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>
        <div class="classic-row-qty">
          <button data-cart-dec="${item.productId}">-</button>
          <input data-cart-qty="${item.productId}" value="${item.qty}" inputmode="numeric">
          <button data-cart-inc="${item.productId}">+</button>
        </div>
      </td>
      <td>${money.format(item.price)}</td>
      <td>${money.format(item.qty * item.price)}</td>
      <td><button class="classic-remove" data-cart-remove="${item.productId}">X</button></td>
    </tr>
  `;
}

function renderCartItem(item) {
  return `
    <div class="cart-item">
      <div class="cart-name">
        <strong>${escapeHtml(item.name)}</strong>
        <span>${money.format(item.price)} Â· desc. ${money.format(item.itemDiscount || 0)} Â· acresc. ${money.format(item.itemSurcharge || 0)}</span>
      </div>
      <div class="qty">
        <button data-cart-dec="${item.productId}">âˆ’</button>
        <input data-cart-qty="${item.productId}" value="${item.qty}" inputmode="numeric">
        <button data-cart-inc="${item.productId}">+</button>
      </div>
      <button class="btn icon danger" data-cart-remove="${item.productId}" title="Remover">Ã—</button>
      <button class="btn ghost" style="grid-column:1 / -1" data-item-adjust="${item.productId}">Desconto/acrescimo do item</button>
    </div>
  `;
}

function renderSales() {
  const sales = state.sales;
  return `
    <div class="view-title">
      <div><span class="eyebrow">Historico da loja</span><h1>Vendas</h1><p class="muted">Consulte, cancele, imprima comanda ou envie pelo WhatsApp.</p></div>
      <div class="top-actions">
        <button class="btn danger" data-clear-sales>Apagar historico</button>
        <button class="btn primary" data-export="vendas">Exportar Excel</button>
      </div>
    </div>
    <section class="panel">${renderSalesTable(sales)}</section>
  `;
}

function renderSalesTable(sales) {
  if (!sales.length) return `<div class="notice">Nenhum registro encontrado.</div>`;
  const statusClass = (status) => status === "Cancelada" ? "danger" : (status === "Mesa aberta" || status === "Comanda aberta") ? "warn" : "good";
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Horario</th><th>Atendimento</th><th>Lanches</th><th>Pagamento</th><th>Status</th><th>Total</th><th>Acoes</th></tr></thead>
        <tbody>
          ${sales.map((sale) => `
            <tr>
              <td>${shortDate.format(new Date(sale.at))} ${shortTime.format(new Date(sale.at))}</td>
              <td>${escapeHtml(saleCustomerName(sale))}</td>
              <td class="sale-items-cell">${escapeHtml(saleItemsText(sale))}</td>
              <td>${escapeHtml(sale.payment)}</td>
              <td><span class="badge ${statusClass(sale.status)}">${sale.status}</span></td>
              <td><strong>${money.format(sale.total)}</strong></td>
              <td class="row-actions">
                <button class="btn ghost" data-receipt="${sale.id}">Comanda</button>
                ${isOpenOrder(sale) ? `<button class="btn primary" data-settle-sale="${sale.id}">Dar baixa</button>` : ""}
                <button class="btn ghost" data-whatsapp="${sale.id}">WhatsApp</button>
                <button class="btn danger" data-cancel-sale="${sale.id}" ${sale.status === "Cancelada" ? "disabled" : ""}>Cancelar</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function saleItemsText(sale) {
  const items = Array.isArray(sale.items) ? sale.items : [];
  if (!items.length) return "-";
  return items.map((item) => `${Number(item.qty || 0)}x ${item.name}`).join(" | ");
}

function renderStock() {
  return `
    <div class="view-title">
      <div><span class="eyebrow">Produtos</span><h1>Estoque</h1><p class="muted">Cadastro, codigo de barras, custo, venda, minimo e movimentacoes.</p></div>
      <div class="top-actions">
        <button class="btn ghost" data-stock-move>Entrada/saida</button>
        <button class="btn danger" data-clear-products>Apagar produtos</button>
        <button class="btn primary" data-product-form>Novo produto</button>
      </div>
    </div>
    <section class="panel">${renderProductTable(state.products, true)}</section>
    <section class="panel">
      <div class="panel-head"><h2>Movimentacoes</h2><button class="btn ghost" data-export="movimentacoes">Exportar</button></div>
      ${renderMovesTable()}
    </section>
  `;
}

function renderProductTable(products, actions = false) {
  if (!products.length) return `<div class="notice">Sem produtos nessa lista.</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Produto</th><th>Categoria</th><th>Codigo</th><th>Custo</th><th>Venda</th><th>Estoque</th>${actions ? "<th>Acoes</th>" : ""}</tr></thead>
        <tbody>
          ${products.map((product) => `
            <tr>
              <td><strong>${escapeHtml(product.name)}</strong></td>
              <td>${escapeHtml(product.category)}</td>
              <td>${product.barcode}</td>
              <td>${money.format(product.cost)}</td>
              <td>${money.format(product.price)}</td>
              <td><span class="badge ${product.stock <= product.minStock ? "warn" : "good"}">${product.stock} un</span></td>
              ${actions ? `<td class="row-actions"><button class="btn ghost" data-product-form="${product.id}">Editar</button><button class="btn danger" data-product-delete="${product.id}">Excluir</button></td>` : ""}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderMovesTable() {
  if (!state.stockMoves.length) return `<div class="notice">Nenhuma movimentacao.</div>`;
  return `
    <div class="table-wrap"><table><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th>Qtd</th><th>Motivo</th><th>Usuario</th></tr></thead><tbody>
      ${state.stockMoves.map((move) => `<tr><td>${shortDate.format(new Date(move.at))}</td><td>${escapeHtml(productById(move.productId)?.name || "-")}</td><td>${move.type}</td><td>${move.qty}</td><td>${escapeHtml(move.reason)}</td><td>${escapeHtml(userById(move.userId)?.name || "-")}</td></tr>`).join("")}
    </tbody></table></div>
  `;
}

function renderCash() {
  const cashActions = `
      <div class="top-actions">
        <button class="btn primary" data-open-cash>${state.cashOpen.isOpen ? "Fechar caixa" : "Abrir caixa"}</button>
      </div>`;
  return `
    <div class="view-title">
      <div><span class="eyebrow">Controle de caixa</span><h1>Abertura e fechamento</h1><p class="muted">Valor inicial, vendas, dinheiro esperado, sangria, suprimento e diferenca.</p></div>
      ${cashActions}
    </div>
    <div class="grid cols-4">
      ${metric("Valor inicial", money.format(state.cashOpen.initial), "Registrado na abertura")}
      ${metric("Vendas dinheiro", money.format(cashSales()), "Somente pagamento em dinheiro")}
      ${metric("Sangrias", money.format(state.cashOpen.withdrawals), "Retiradas")}
      ${metric("Suprimentos", money.format(state.cashOpen.supplies), "Entradas manuais")}
    </div>
    <section class="panel">
      <div class="panel-head"><h2>Fechamento previsto</h2><span class="badge">${money.format(cashExpected())}</span></div>
      <div class="notice">Ao fechar, informe o dinheiro contado. O sistema calcula automaticamente a diferenca e registra no historico.</div>
    </section>
    <section class="panel cash-movement-panel">
      <div class="panel-head"><h2>Sangria e suprimento</h2><span class="badge">Movimentar dinheiro</span></div>
      <div class="cash-movement-actions">
        <button class="cash-movement-card danger" data-cash-flow="Sangria">
          <strong>Sangria</strong>
          <span>Retirar dinheiro do caixa</span>
          <b>${money.format(state.cashOpen.withdrawals || 0)}</b>
        </button>
        <button class="cash-movement-card good" data-cash-flow="Suprimento">
          <strong>Suprimento</strong>
          <span>Adicionar dinheiro ao caixa</span>
          <b>${money.format(state.cashOpen.supplies || 0)}</b>
        </button>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Dias de caixa aberto e fechado</h2><span class="badge">${state.cashOpen.isOpen ? "Aberto hoje" : "Fechado"}</span></div>
      ${renderCashHistoryTable()}
    </section>
  `;
}

function currentCashRecord() {
  return {
    id: "atual",
    openedAt: state.cashOpen.openedAt,
    closedAt: state.cashOpen.closedAt || "",
    initial: Number(state.cashOpen.initial || 0),
    salesCash: cashSales(),
    withdrawals: Number(state.cashOpen.withdrawals || 0),
    supplies: Number(state.cashOpen.supplies || 0),
    expected: cashExpected(),
    counted: Number(state.cashOpen.counted || 0),
    difference: Number(state.cashOpen.difference || 0),
    status: state.cashOpen.isOpen ? "Aberto" : "Fechado",
  };
}

function renderCashHistoryTable() {
  const rows = [currentCashRecord(), ...(state.cashHistory || [])];
  return `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Dia</th><th>Abertura</th><th>Fechamento</th><th>Status</th><th>Inicial</th><th>Vendas dinheiro</th><th>Sangria</th><th>Suprimento</th><th>Esperado</th><th>Contado</th><th>Diferenca</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td>${shortDate.format(new Date(row.openedAt))}</td>
              <td>${shortTime.format(new Date(row.openedAt))}</td>
              <td>${row.closedAt ? shortTime.format(new Date(row.closedAt)) : "-"}</td>
              <td><span class="badge ${row.status === "Aberto" ? "good" : "danger"}">${row.status}</span></td>
              <td>${money.format(row.initial)}</td>
              <td>${money.format(row.salesCash)}</td>
              <td>${money.format(row.withdrawals)}</td>
              <td>${money.format(row.supplies)}</td>
              <td><strong>${money.format(row.expected)}</strong></td>
              <td>${row.status === "Aberto" ? "-" : money.format(row.counted)}</td>
              <td>${row.status === "Aberto" ? "-" : money.format(row.difference)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function cashSales() {
  const openedAt = state.cashOpen.openedAt ? new Date(state.cashOpen.openedAt) : startOfLocalDay();
  const closedAt = state.cashOpen.closedAt ? new Date(state.cashOpen.closedAt) : new Date();
  return salesBetween(openedAt, closedAt).filter((sale) => sale.payment === "Dinheiro").reduce((sum, sale) => sum + sale.total, 0);
}

function cashExpected() {
  return Number(state.cashOpen.initial || 0) + cashSales() + Number(state.cashOpen.supplies || 0) - Number(state.cashOpen.withdrawals || 0);
}

function renderPeople() {
  return `
    <div class="view-title">
      <div><span class="eyebrow">Cadastros</span><h1>Clientes, fornecedores e usuarios</h1><p class="muted">Base comercial, permissoes e comissoes por venda.</p></div>
      <div class="top-actions"><button class="btn primary" data-person-form="client">Novo cliente</button><button class="btn ghost" data-person-form="user">Novo usuario</button></div>
    </div>
    <div class="grid cols-3">
      <section class="panel"><div class="panel-head"><h2>Clientes</h2></div>${simpleTable(["Nome", "Telefone", "Pendente"], state.clients.map((c) => [c.name, c.phone, money.format(c.debt)]))}</section>
      <section class="panel"><div class="panel-head"><h2>Fornecedores</h2></div>${simpleTable(["Nome", "Contato", "Telefone"], state.suppliers.map((s) => [s.name, s.contact, s.phone]))}</section>
      <section class="panel"><div class="panel-head"><h2>Funcionarios</h2></div>${simpleTable(["Nome", "Funcao", "Comissao"], state.employees.map((e) => [e.name, e.role, `${e.commission}%`]))}</section>
    </div>
    <section class="panel"><div class="panel-head"><h2>Usuarios do sistema</h2></div>${simpleTable(["Nome", "E-mail", "Permissao"], state.users.map((u) => [u.name, u.email, u.role]))}</section>
  `;
}

function renderFinance() {
  return `
    <div class="view-title">
      <div><span class="eyebrow">Financeiro</span><h1>Contas a receber e pagar</h1><p class="muted">Pendentes, cobrancas, despesas fixas, fornecedores e funcionarios.</p></div>
      <button class="btn primary" data-finance-form>Nova conta</button>
    </div>
    <div class="grid cols-2">
      <section class="panel"><div class="panel-head"><h2>Receber</h2><button class="btn ghost" data-export="receber">Exportar</button></div>${simpleTable(["Nome", "Valor", "Vencimento", "Status"], state.receivables.map((r) => [r.debtorName || "-", money.format(r.value), shortDate.format(new Date(r.due)), r.status]))}</section>
      <section class="panel"><div class="panel-head"><h2>Pagar</h2><button class="btn ghost" data-export="pagar">Exportar</button></div>${simpleTable(["Conta", "Valor", "Vencimento", "Status"], state.payables.map((p) => [p.name, money.format(p.value), shortDate.format(new Date(p.due)), p.status]))}</section>
    </div>
  `;
}

function renderQuotes() {
  return `
    <div class="view-title">
      <div><span class="eyebrow">Pre-venda</span><h1>Orcamentos</h1><p class="muted">Crie orcamentos e transforme em venda quando o cliente aprovar.</p></div>
      <button class="btn primary" data-quote-form>Novo orcamento</button>
    </div>
    <section class="panel">
      <div class="table-wrap"><table><thead><tr><th>Cliente</th><th>Data</th><th>Status</th><th>Total</th><th>Acoes</th></tr></thead><tbody>
      ${state.quotes.map((quote) => `<tr><td>${escapeHtml(clientById(quote.clientId)?.name || "-")}</td><td>${shortDate.format(new Date(quote.createdAt))}</td><td>${quote.status}</td><td>${money.format(quote.total)}</td><td><button class="btn primary" data-quote-sale="${quote.id}">Virar venda</button></td></tr>`).join("")}
      </tbody></table></div>
    </section>
  `;
}

function groupSum(rows, key) {
  return rows.reduce((acc, row) => {
    acc[row[key]] = (acc[row[key]] || 0) + row.total;
    return acc;
  }, {});
}

function bars(data, suffix) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return `<div class="notice">Sem dados hoje.</div>`;
  const max = Math.max(...entries.map(([, value]) => value));
  return `<div class="chart-bars">${entries.map(([label, value]) => `<div class="bar"><strong>${escapeHtml(label)}</strong><div class="bar-track"><div class="bar-fill" style="width:${Math.max(6, (value / max) * 100)}%"></div></div><span>${suffix === "R$" ? money.format(value) : `${value} ${suffix}`}</span></div>`).join("")}</div>`;
}

function renderAudit() {
  const rows = state.audit;
  return `
    <div class="view-title"><div><span class="eyebrow">Rastreabilidade</span><h1>Historico de alteracoes</h1><p class="muted">Cancelamentos, estoque, descontos, sangrias, suprimentos, trocas e backup.</p></div></div>
    <section class="panel">${simpleTable(["Data", "Usuario", "Acao", "Detalhe"], rows.map((a) => [shortDate.format(new Date(a.at)) + " " + shortTime.format(new Date(a.at)), userById(a.userId)?.name || "Sistema", a.action, a.detail]))}</section>
  `;
}

function simpleTable(headers, rows) {
  if (!rows.length) return `<div class="notice">Nenhum registro.</div>`;
  return `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function bindLogin() {
  const loginForm = $("#login-form");
  const loginInput = loginForm.querySelector("[name='pdv_login']");
  const passwordInput = loginForm.querySelector("[name='pdv_password']");
  const clearLoginFields = () => {
    loginInput.value = "";
    passwordInput.value = "";
  };
  clearLoginFields();
  requestAnimationFrame(clearLoginFields);
  setTimeout(clearLoginFields, 120);
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    normalizeState(state);
    const login = String(form.get("pdv_login") || "").trim();
    const normalizedLogin = normalizeLogin(login);
    const password = String(form.get("pdv_password") || "").trim();
    const user = state.users.find((item) => userMatchesLogin(item, normalizedLogin));
    if (user && await verifyPasswordInput(password, user)) {
      await protectRecordPassword(user, password);
      state.session = { id: user.id, at: new Date().toISOString() };
      saveState("Login", `Usuario ${user.name} entrou no sistema`);
      render();
      return;
    }
    const platformClient = (state.platformClients || []).find((client) => {
      const possibleLogins = [client.login, client.email, client.storeName].map(normalizeLogin);
      return possibleLogins.includes(normalizedLogin);
    });
    if (platformClient && !await verifyPasswordInput(password, platformClient)) {
      notifyError("E-mail ou senha invalidos.");
      return;
    }
    if (platformClient?.status === "Bloqueado") {
      notifyError("Este cliente esta bloqueado. Ative o cliente no painel administrador.");
      return;
    }
    if (platformClient?.plan !== "Vitalicio" && daysUntilDue(platformClient.due) < 0) {
      notifyError("Acesso vencido. Renove o cliente no painel administrador.");
      return;
    }
    if (platformClient) {
      await protectRecordPassword(platformClient, password);
      state.session = { id: "u2", platformClientId: platformClient.id, at: new Date().toISOString() };
      loadClientStore(platformClient.id);
      saveState("Login cliente PDV", `Cliente ${platformClient.storeName} entrou no sistema`);
      render();
      const expiry = platformClientExpiry(platformClient);
      if (expiry.warning) {
        setTimeout(() => showMessage("Aviso de vencimento", `O acesso vence ${expiry.days === 0 ? "hoje" : `em ${expiry.days} dia(s)`}.`, "warn"), 250);
      }
      return;
    }
    notifyError("E-mail ou senha invalidos.");
  });
}

function bindApp() {
  startLiveClock();
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
    state.currentView = button.dataset.view;
    render();
  }));
  $("[data-logout]")?.addEventListener("click", () => {
    syncActiveClientStore();
    state.session = null;
    saveState();
    render();
  });
  $("[data-toggle-menu]")?.addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("[data-backup]")?.addEventListener("click", runManualBackup);
  bindPos();
  bindActions();
}

function bindPos() {
  $("#product-search")?.addEventListener("input", (event) => {
    state.pos.search = event.target.value;
    render();
  });
  document.querySelectorAll("[data-add-product]").forEach((button) => button.addEventListener("click", () => addProduct(button.dataset.addProduct)));
  document.querySelectorAll("[data-cart-inc]").forEach((button) => button.addEventListener("click", () => changeQty(button.dataset.cartInc, 1)));
  document.querySelectorAll("[data-cart-dec]").forEach((button) => button.addEventListener("click", () => changeQty(button.dataset.cartDec, -1)));
  document.querySelectorAll("[data-cart-remove]").forEach((button) => button.addEventListener("click", () => {
    state.cart = state.cart.filter((item) => item.productId !== button.dataset.cartRemove);
    render();
  }));
  document.querySelectorAll("[data-cart-qty]").forEach((input) => input.addEventListener("change", () => setQty(input.dataset.cartQty, Number(input.value || 1))));
  document.querySelectorAll("[data-item-adjust]").forEach((button) => button.addEventListener("click", () => itemAdjust(button.dataset.itemAdjust)));
  $("#sale-payment")?.addEventListener("change", (event) => {
    state.pos.payment = event.target.value;
    if (state.pos.payment !== "Dinheiro") state.pos.received = 0;
    render();
  });
  $("#sale-discount")?.addEventListener("change", (event) => {
    state.pos.discount = Number(event.target.value || 0);
    render();
  });
  $("#sale-surcharge")?.addEventListener("change", (event) => {
    state.pos.surcharge = Number(event.target.value || 0);
    render();
  });
  $("#sale-received")?.addEventListener("input", (event) => {
    state.pos.received = Number(event.target.value || 0);
    const changeValue = $("#change-value");
    if (changeValue) changeValue.textContent = money.format(saleChange());
  });
  $("#debtor-name")?.addEventListener("input", (event) => {
    state.pos.debtorName = event.target.value;
  });
  $("#table-number")?.addEventListener("input", (event) => {
    state.pos.tableNumber = event.target.value;
  });
  $("#travel-name")?.addEventListener("input", (event) => {
    state.pos.travelName = event.target.value;
  });
  $("#travel-address")?.addEventListener("input", (event) => {
    state.pos.travelAddress = event.target.value;
  });
  document.querySelectorAll("[data-attendance-type]").forEach((button) => button.addEventListener("click", () => {
    state.pos.attendanceType = button.dataset.attendanceType;
    if (state.pos.attendanceType !== "Entrega") {
      state.pos.delivery = false;
      state.pos.deliveryFee = 0;
    }
    render();
  }));
  $("[data-delivery-toggle]")?.addEventListener("click", () => {
    state.pos.delivery = !state.pos.delivery;
    if (!state.pos.delivery) state.pos.deliveryFee = 0;
    render();
  });
  $("#delivery-fee")?.addEventListener("input", (event) => {
    state.pos.deliveryFee = Number(event.target.value || 0);
    const total = $(".classic-liquid strong");
    const changeValue = $("#change-value");
    if (total) total.textContent = money.format(saleTotal());
    if (changeValue) changeValue.textContent = money.format(saleChange());
  });
  $("[data-clear-cart]")?.addEventListener("click", () => {
    state.cart = [];
    render();
  });
  $("[data-barcode]")?.addEventListener("click", () => {
    const code = prompt("Digite ou leia o codigo de barras:");
    const product = state.products.find((item) => item.barcode === code);
    if (product) addProduct(product.id);
    else notifyError("Produto nao encontrado.");
  });
  $("[data-finish-sale]")?.addEventListener("click", finishSale);
}

function bindActions() {
  document.querySelectorAll("[data-receipt]").forEach((button) => button.addEventListener("click", () => printReceipt(button.dataset.receipt)));
  document.querySelectorAll("[data-whatsapp]").forEach((button) => button.addEventListener("click", () => sendWhatsapp(button.dataset.whatsapp)));
  document.querySelectorAll("[data-settle-sale]").forEach((button) => button.addEventListener("click", () => settleSale(button.dataset.settleSale)));
  document.querySelectorAll("[data-cancel-sale]").forEach((button) => button.addEventListener("click", () => cancelSale(button.dataset.cancelSale)));
  $("[data-clear-sales]")?.addEventListener("click", clearSalesHistory);
  document.querySelectorAll("[data-product-form]").forEach((button) => button.addEventListener("click", () => productForm(button.dataset.productForm || "")));
  document.querySelectorAll("[data-product-delete]").forEach((button) => button.addEventListener("click", () => deleteProduct(button.dataset.productDelete)));
  $("[data-clear-products]")?.addEventListener("click", clearProducts);
  $("[data-stock-move]")?.addEventListener("click", stockMoveForm);
  $("[data-open-cash]")?.addEventListener("click", cashForm);
  document.querySelectorAll("[data-cash-flow]").forEach((button) => button.addEventListener("click", () => cashFlow(button.dataset.cashFlow)));
  document.querySelectorAll("[data-export]").forEach((button) => button.addEventListener("click", () => exportCsv(button.dataset.export)));
  $("[data-person-form='client']")?.addEventListener("click", clientForm);
  $("[data-person-form='user']")?.addEventListener("click", userForm);
  $("[data-finance-form]")?.addEventListener("click", financeForm);
  $("[data-quote-form]")?.addEventListener("click", quoteForm);
  document.querySelectorAll("[data-quote-sale]").forEach((button) => button.addEventListener("click", () => quoteToSale(button.dataset.quoteSale)));
  document.querySelectorAll("[data-platform-client-form]").forEach((button) => button.addEventListener("click", () => platformClientForm(button.dataset.platformClientForm || "")));
  document.querySelectorAll("[data-platform-status]").forEach((button) => button.addEventListener("click", () => togglePlatformClientStatus(button.dataset.platformStatus)));
  document.querySelectorAll("[data-platform-delete]").forEach((button) => button.addEventListener("click", () => deletePlatformClient(button.dataset.platformDelete)));
  document.querySelectorAll("[data-platform-renew]").forEach((button) => button.addEventListener("click", () => renewPlatformClient(button.dataset.platformRenew)));
  document.querySelectorAll("[data-platform-whatsapp]").forEach((button) => button.addEventListener("click", () => platformClientWhatsapp(button.dataset.platformWhatsapp)));
  $("[data-export-platform-clients]")?.addEventListener("click", exportPlatformClients);
}

function startLiveClock() {
  if (clockTimer) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
  const clock = $("[data-live-clock]");
  if (!clock) return;
  const updateClock = () => {
    clock.textContent = liveTime.format(new Date());
  };
  updateClock();
  clockTimer = setInterval(updateClock, 1000);
}

function addProduct(id) {
  const product = productById(id);
  if (!product || product.stock <= 0) return notifyError("Produto sem estoque.");
  const existing = state.cart.find((item) => item.productId === id);
  if (existing) {
    if (existing.qty >= product.stock) return notifyError(`Estoque disponivel: ${product.stock} un.`);
    existing.qty += 1;
  }
  else state.cart.push({ productId: product.id, name: product.name, price: product.price, cost: product.cost, qty: 1, itemDiscount: 0, itemSurcharge: 0 });
  render();
}

function changeQty(id, delta) {
  const item = state.cart.find((row) => row.productId === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  render();
}

function setQty(id, qty) {
  const item = state.cart.find((row) => row.productId === id);
  if (!item) return;
  const product = productById(id);
  item.qty = Math.min(product?.stock || qty, Math.max(1, qty));
  render();
}

function itemAdjust(id) {
  const item = state.cart.find((row) => row.productId === id);
  if (!item) return;
  openModal("Ajuste do item", `
    <form id="item-adjust-form" class="form-grid">
      <label class="field"><span>Produto</span><input value="${escapeHtml(item.name)}" readonly></label>
      ${field("discount", "Desconto em R$", item.itemDiscount || 0, "number")}
      ${field("surcharge", "Acrescimo em R$", item.itemSurcharge || 0, "number")}
    </form>
  `, () => {
    const data = Object.fromEntries(new FormData($("#item-adjust-form")));
    item.itemDiscount = Number(data.discount || 0);
    item.itemSurcharge = Number(data.surcharge || 0);
    saveState("Ajuste de item", `${item.name}: desconto ${money.format(item.itemDiscount)}, acrescimo ${money.format(item.itemSurcharge)}`);
    closeModal();
    render();
  });
}

function finishSale() {
  const total = saleTotal();
  const optionalPaymentTypes = ["Mesa", "Entrega", "Retirada"];
  const hasOptionalPayment = optionalPaymentTypes.includes(state.pos.attendanceType);
  const receivedValue = Number(state.pos.received || 0);
  const isPaidNow = hasOptionalPayment && (state.pos.payment !== "Dinheiro" || receivedValue >= total);
  const isOpenComanda = hasOptionalPayment && !isPaidNow;
  if (!state.cashOpen.isOpen) return notifyError("Abra o caixa antes de vender.");
  if (!state.cart.length) return notifyError("Adicione pelo menos um produto.");
  if (!hasOptionalPayment && state.pos.payment === "Dinheiro" && receivedValue < total) {
    return notifyError("Valor recebido menor que o total da venda.");
  }
  if (hasOptionalPayment && state.pos.payment === "Dinheiro" && receivedValue > 0 && receivedValue < total) {
    return notifyError("Para pagar agora, informe o valor total recebido. Para comanda aberta, deixe o valor recebido vazio.");
  }
  const sale = {
    id: uid("v"),
    at: new Date().toISOString(),
    userId: state.session.id,
    clientId: "",
    attendanceType: state.pos.attendanceType || "Balcao",
    tableNumber: String(state.pos.tableNumber || "").trim(),
    travelName: String(state.pos.travelName || "").trim(),
    travelAddress: String(state.pos.travelAddress || "").trim(),
    debtorName: "",
    payment: isOpenComanda ? "Aguardando baixa" : state.pos.payment,
    status: isOpenComanda ? "Comanda aberta" : "Concluida",
    discount: Number(state.pos.discount || 0),
    surcharge: Number(state.pos.surcharge || 0),
    received: isOpenComanda ? 0 : receivedValue,
    change: !isOpenComanda && state.pos.payment === "Dinheiro" ? saleChange() : 0,
    delivery: state.pos.attendanceType === "Entrega" && state.pos.delivery ? {
      enabled: true,
      fee: Number(state.pos.deliveryFee || 0),
    } : { enabled: false, label: "Sem entrega", fee: 0 },
    total,
    cost: state.cart.reduce((sum, item) => sum + item.cost * item.qty, 0),
    items: structuredClone(state.cart),
  };
  for (const item of sale.items) {
    const product = productById(item.productId);
    if (product.stock < item.qty) return notifyError(`Estoque insuficiente para ${product.name}.`);
  }
  sale.items.forEach((item) => {
    const product = productById(item.productId);
    product.stock -= item.qty;
    state.stockMoves.unshift({ id: uid("m"), productId: product.id, type: "Saida", qty: item.qty, reason: `Venda ${sale.id}`, at: sale.at, userId: state.session.id });
  });
  state.sales.unshift(sale);
  state.cart = [];
  state.pos = { search: "", payment: "Dinheiro", attendanceType: "Balcao", tableNumber: "", travelName: "", travelAddress: "", debtorName: "", discount: 0, surcharge: 0, received: 0, delivery: false, deliveryFee: 0, pending: false };
  saveState(isOpenComanda ? "Comanda criada" : "Venda realizada", `${sale.id} - ${money.format(total)}`);
  render();
  showSaleSuccess(sale.id);
}

function showSaleSuccess(saleId) {
  const sale = state.sales.find((item) => item.id === saleId);
  if (!sale) return;
  const openOrder = isOpenOrder(sale);
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop success-backdrop">
      <section class="sale-success">
        <div class="success-mark">OK</div>
        <span>${openOrder ? "Comanda criada" : "Venda confirmada"}</span>
        <h2>${money.format(sale.total)}</h2>
        <p>${openOrder ? `${escapeHtml(saleCustomerName(sale))} aberta. Imprima a comanda para preparar o pedido e faca a baixa quando receber.` : `Venda ${sale.id} finalizada com sucesso. Escolha se deseja imprimir a comanda.`}</p>
        <div class="success-actions">
          <button class="btn primary" data-success-print="${sale.id}">Imprimir comanda</button>
          <button class="btn ghost" data-success-close>Não imprimir</button>
        </div>
      </section>
    </div>
  `;
  $("[data-success-print]")?.addEventListener("click", () => {
    closeModal();
    printReceipt(saleId);
  });
  $("[data-success-close]")?.addEventListener("click", closeModal);
}

function settleSale(id) {
  const sale = state.sales.find((item) => item.id === id);
  if (!isOpenOrder(sale)) return;
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop soft-backdrop">
      <section class="modal settle-modal">
        <header><h2>Dar baixa na comanda</h2><button class="btn icon ghost" data-close-modal>X</button></header>
        <main>
          <div class="settle-summary">
            <span>${escapeHtml(saleCustomerName(sale))}</span>
            <strong>${money.format(sale.total)}</strong>
          </div>
          <form id="settle-form" class="form-grid">
            <label class="field"><span>Pagamento</span><select name="payment" id="settle-payment"><option>Dinheiro</option><option>Pix</option><option>Cartao</option></select></label>
            <label class="field" id="settle-received-field"><span>Valor recebido</span><input name="received" id="settle-received" type="number" min="0" step="0.01" value="${sale.total.toFixed(2)}"></label>
          </form>
          <div class="settle-change"><span>Troco</span><strong id="settle-change">${money.format(0)}</strong></div>
        </main>
        <footer><button class="btn ghost" data-close-modal>Cancelar</button><button class="btn primary" data-confirm-settle>Confirmar baixa</button></footer>
      </section>
    </div>
  `;
  const updateSettleFields = () => {
    const payment = $("#settle-payment").value;
    const field = $("#settle-received-field");
    const receivedInput = $("#settle-received");
    const changeBox = $("#settle-change");
    const isCash = payment === "Dinheiro";
    field.classList.toggle("hidden", !isCash);
    changeBox.classList.toggle("hidden", !isCash);
    if (isCash) {
      const received = Number(receivedInput.value || 0);
      $("#settle-change").textContent = money.format(Math.max(0, received - sale.total));
    }
  };
  document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
  $("#settle-payment")?.addEventListener("change", updateSettleFields);
  $("#settle-received")?.addEventListener("input", updateSettleFields);
  $("[data-confirm-settle]")?.addEventListener("click", () => {
    const form = Object.fromEntries(new FormData($("#settle-form")));
    const payment = form.payment;
    let received = sale.total;
    let change = 0;
    if (payment === "Dinheiro") {
      received = Number(form.received || 0);
      if (received < sale.total) return notifyError("Valor recebido menor que o total da comanda.");
      change = Math.max(0, received - sale.total);
    }
    sale.payment = payment;
    sale.status = "Concluida";
    sale.received = payment === "Dinheiro" ? received : 0;
    sale.change = payment === "Dinheiro" ? change : 0;
    sale.paidAt = new Date().toISOString();
    saveState("Comanda baixada", `${saleCustomerName(sale)} - ${payment} - ${money.format(sale.total)}`);
    closeModal();
    render();
    showMessage("Comanda baixada", `${saleCustomerName(sale)} recebida em ${payment}.${payment === "Dinheiro" ? ` Troco: ${money.format(change)}` : ""}`, "success");
  });
  updateSettleFields();
}

function cancelSale(id) {
  const sale = state.sales.find((item) => item.id === id);
  if (!sale || sale.status === "Cancelada") return;
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop soft-backdrop">
      <section class="modal">
        <header><h2>Cancelar venda</h2><button class="btn icon ghost" data-close-modal>X</button></header>
        <main>
          <p class="muted">Informe o motivo para registrar no historico.</p>
          <label class="field"><span>Motivo</span><input id="cancel-reason" placeholder="Ex: cliente desistiu" autofocus></label>
        </main>
        <footer><button class="btn ghost" data-close-modal>Voltar</button><button class="btn danger" data-confirm-cancel>Cancelar venda</button></footer>
      </section>
    </div>
  `;
  document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
  $("[data-confirm-cancel]")?.addEventListener("click", () => {
    const reason = String($("#cancel-reason").value || "").trim();
    if (!reason) return notifyError("Informe o motivo do cancelamento.");
    sale.status = "Cancelada";
    sale.cancelReason = reason;
    sale.cancelUserId = state.session.id;
    sale.items.forEach((item) => {
      const product = productById(item.productId);
      if (product) {
        product.stock += item.qty;
        state.stockMoves.unshift({ id: uid("m"), productId: product.id, type: "Entrada", qty: item.qty, reason: `Cancelamento ${id}`, at: new Date().toISOString(), userId: state.session.id });
      }
    });
    if (sale.payment === "Pendente" || sale.status === "Pendente") {
      state.receivables = state.receivables.map((item) => item.saleId === id ? { ...item, status: "Cancelado", history: `${item.history || ""} | Venda cancelada: ${reason}` } : item);
    }
    saveState("Venda cancelada", `${id}: ${reason}`);
    closeModal();
    render();
    showMessage("Venda cancelada", "A venda foi cancelada e o estoque foi devolvido.", "success");
  });
}

function clearSalesHistory() {
  if (!state.sales.length) return notifyError("Nao ha vendas para apagar.");
  confirmModal("Apagar historico", "Deseja apagar todo o historico de vendas? Essa acao nao volta.", () => {
    state.sales = [];
    state.receivables = [];
    state.cart = [];
    state.pos = { search: "", payment: "Dinheiro", attendanceType: "Balcao", tableNumber: "", travelName: "", travelAddress: "", debtorName: "", discount: 0, surcharge: 0, received: 0, delivery: false, deliveryFee: 0, pending: false };
    saveState("Historico de vendas apagado", "Todas as vendas foram removidas");
    render();
  }, "Apagar");
}

function printReceipt(id) {
  const sale = state.sales.find((item) => item.id === id);
  if (!sale) return;
  const customer = escapeHtml(saleCustomerName(sale));
  const dateTime = `${shortDate.format(new Date(sale.at))} ${shortTime.format(new Date(sale.at))}`;
  const receipt = document.createElement("div");
  receipt.id = "receipt-print";
  receipt.innerHTML = `
    <section class="print-command">
      <div class="print-title">COMANDA</div>
      <div class="print-attendance">${customer}</div>
      <div class="print-command-meta">
        <span>${dateTime}</span>
        <span>${sale.id}</span>
      </div>
      <div class="print-command-items">
        ${sale.items.map((item) => `
          <div class="print-command-item">
            <strong>${item.qty}x ${escapeHtml(item.name)}</strong>
          </div>
        `).join("")}
      </div>
      ${sale.delivery?.enabled ? `<div class="print-command-delivery">ENTREGA</div>` : ""}
    </section>
  `;
  document.body.appendChild(receipt);
  window.print();
  receipt.remove();
}

function sendWhatsapp(id) {
  const sale = state.sales.find((item) => item.id === id);
  const phone = prompt("Telefone com DDI e DDD:");
  if (!phone) return;
  const text = encodeURIComponent(`Recibo FluxoCaixa\nVenda: ${sale.id}\nTotal: ${money.format(sale.total)}\nPagamento: ${sale.payment}`);
  window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
}

function productForm(id = "") {
  const product = productById(id) || { name: "", barcode: "", category: "", cost: 0, price: 0, stock: 0, minStock: 0 };
  openModal("Produto", `
    <form id="product-form" class="form-grid">
      ${field("name", "Nome", product.name)}
      ${field("barcode", "Codigo de barras", product.barcode)}
      ${field("category", "Categoria", product.category)}
      ${field("cost", "Preco de custo", product.cost, "number")}
      ${field("price", "Preco de venda", product.price, "number")}
      ${field("stock", "Quantidade", product.stock, "number")}
      ${field("minStock", "Estoque minimo", product.minStock, "number")}
    </form>
  `, () => {
    const data = Object.fromEntries(new FormData($("#product-form")));
    const payload = { ...product, ...data, cost: Number(data.cost), price: Number(data.price), stock: Number(data.stock), minStock: Number(data.minStock) };
    if (id) Object.assign(product, payload);
    else state.products.unshift({ ...payload, id: uid("p") });
    saveState(id ? "Produto alterado" : "Produto criado", payload.name);
    closeModal();
    render();
  });
}

function deleteProduct(id) {
  const product = productById(id);
  if (!product) return;
  const usedInSales = state.sales.some((sale) => sale.items.some((item) => item.productId === id));
  const message = usedInSales
    ? `O produto "${product.name}" ja aparece no historico de vendas. Deseja excluir mesmo assim?`
    : `Deseja excluir o produto "${product.name}"?`;
  confirmModal("Excluir produto", message, () => {
    state.products = state.products.filter((item) => item.id !== id);
    state.cart = state.cart.filter((item) => item.productId !== id);
    state.stockMoves.unshift({ id: uid("m"), productId: id, type: "Saida", qty: product.stock, reason: "Produto excluido do estoque", at: new Date().toISOString(), userId: state.session.id });
    saveState("Produto excluido", product.name);
    render();
  }, "Excluir");
}

function clearProducts() {
  if (!state.products.length) return notifyError("Nao ha produtos para apagar.");
  confirmModal("Apagar produtos", "Deseja apagar todos os produtos do estoque? Essa acao nao volta.", () => {
    state.products = [];
    state.cart = [];
    state.stockMoves.unshift({ id: uid("m"), productId: "", type: "Saida", qty: 0, reason: "Todos os produtos foram apagados", at: new Date().toISOString(), userId: state.session.id });
    saveState("Produtos apagados", "Todos os produtos foram removidos do estoque");
    render();
  }, "Apagar");
}

function stockMoveForm() {
  openModal("Entrada ou saida de estoque", `
    <form id="move-form" class="form-grid">
      <label class="field"><span>Produto</span><select name="productId">${state.products.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("")}</select></label>
      <label class="field"><span>Tipo</span><select name="type"><option>Entrada</option><option>Saida</option></select></label>
      ${field("qty", "Quantidade", 1, "number")}
      <label class="field" style="grid-column:1 / -1"><span>Motivo</span><textarea name="reason">Ajuste manual</textarea></label>
    </form>
  `, () => {
    const data = Object.fromEntries(new FormData($("#move-form")));
    const product = productById(data.productId);
    const qty = Number(data.qty);
    if (!product || qty <= 0) return notifyError("Informe uma quantidade valida.");
    if (data.type === "Saida" && product.stock < qty) return notifyError(`Estoque insuficiente. Disponivel: ${product.stock} un.`);
    product.stock += data.type === "Entrada" ? qty : -qty;
    state.stockMoves.unshift({ id: uid("m"), productId: data.productId, type: data.type, qty, reason: data.reason, at: new Date().toISOString(), userId: state.session.id });
    saveState("Estoque movimentado", `${product.name}: ${data.type} ${qty}`);
    closeModal();
    render();
  });
}

function cashForm() {
  if (state.cashOpen.isOpen) {
    openModal("Fechar caixa", `
      <form id="cash-close-form" class="cash-modal-form">
        <div class="cash-modal-summary">
          <span>Valor esperado</span>
          <strong>${money.format(cashExpected())}</strong>
        </div>
        <label class="field"><span>Dinheiro contado no caixa</span><input name="counted" type="number" min="0" step="0.01" value="${cashExpected()}"></label>
      </form>
    `, () => {
      const data = Object.fromEntries(new FormData($("#cash-close-form")));
      const counted = Number(data.counted || 0);
      const diff = counted - cashExpected();
      const closedAt = new Date().toISOString();
      const record = {
        id: uid("cx"),
        openedAt: state.cashOpen.openedAt,
        closedAt,
        initial: Number(state.cashOpen.initial || 0),
        salesCash: cashSales(),
        withdrawals: Number(state.cashOpen.withdrawals || 0),
        supplies: Number(state.cashOpen.supplies || 0),
        expected: cashExpected(),
        counted,
        difference: diff,
        status: "Fechado",
      };
      state.cashHistory = state.cashHistory || [];
      state.cashHistory.unshift(record);
      state.cashOpen.isOpen = false;
      state.cashOpen.closedAt = closedAt;
      state.cashOpen.counted = counted;
      state.cashOpen.difference = diff;
      saveState("Caixa fechado", `Contado ${money.format(counted)}. Diferenca ${money.format(diff)}`);
      closeModal();
      render();
    });
    return;
  }
  openModal("Abrir caixa", `
    <form id="cash-open-form" class="cash-modal-form">
      <div class="cash-modal-summary">
        <span>Novo caixa</span>
        <strong>Informe o valor inicial</strong>
      </div>
      <label class="field"><span>Valor inicial do caixa</span><input name="initial" type="number" min="0" step="0.01" value="0" autofocus></label>
    </form>
  `, () => {
    const data = Object.fromEntries(new FormData($("#cash-open-form")));
    const initial = Number(data.initial || 0);
    state.cashOpen = { isOpen: true, openedAt: new Date().toISOString(), closedAt: "", initial, withdrawals: 0, supplies: 0, counted: 0, difference: 0 };
    saveState("Caixa aberto", `Valor inicial ${money.format(initial)}`);
    closeModal();
    render();
  });
}

function cashFlow(type) {
  openModal(type, `
    <form id="cash-flow-form" class="cash-modal-form">
      <div class="cash-modal-summary">
        <span>${type}</span>
        <strong>${type === "Sangria" ? "Retirada de dinheiro" : "Entrada de dinheiro"}</strong>
      </div>
      <label class="field"><span>Valor</span><input name="value" type="number" min="0" step="0.01" value="0" autofocus></label>
    </form>
  `, () => {
    const data = Object.fromEntries(new FormData($("#cash-flow-form")));
    const value = Number(data.value || 0);
    if (!value) return;
    if (type === "Sangria") state.cashOpen.withdrawals += value;
    else state.cashOpen.supplies += value;
    saveState(type, money.format(value));
    closeModal();
    render();
  });
}

function clientForm() {
  openModal("Novo cliente", `<form id="client-form" class="form-grid">${field("name", "Nome", "")}${field("phone", "WhatsApp", "")}${field("email", "E-mail", "")}</form>`, () => {
    const data = Object.fromEntries(new FormData($("#client-form")));
    state.clients.unshift({ id: uid("c"), ...data, debt: 0 });
    saveState("Cliente criado", data.name);
    closeModal();
    render();
  });
}

function platformClientForm(id = "") {
  const newPassword = randomPassword();
  const client = (state.platformClients || []).find((item) => item.id === id) || {
    storeName: "",
    owner: "",
    phone: "",
    email: "",
    login: "",
    passwordHash: "",
    city: "",
    plan: "Mensal",
    status: "Ativo",
    due: todayKey(new Date(Date.now() + 31 * 86400000)),
    monthly: 50,
    users: "Ilimitado",
  };
  openModal(id ? "Editar cliente do PDV" : "Novo cliente do PDV", `
    <form id="platform-client-form" class="form-grid platform-client-form">
      ${field("storeName", "Nome da loja/cliente", client.storeName)}
      ${field("owner", "Responsavel", client.owner)}
      ${field("phone", "WhatsApp", client.phone)}
      ${field("email", "E-mail de acesso", client.email)}
      ${field("login", "Login do cliente", client.login)}
      <label class="field"><span>${id ? "Nova senha do cliente" : "Senha inicial do cliente"}</span><input name="password" type="text" value="${id ? "" : newPassword}" placeholder="${id ? "Preencha apenas se quiser trocar" : ""}" autocomplete="new-password"></label>
      ${field("city", "Cidade", client.city)}
      <label class="field"><span>Plano</span><select name="plan" id="platform-plan"><option value="Mensal" ${client.plan !== "Vitalicio" ? "selected" : ""}>Mensal - R$ 50,00</option><option value="Vitalicio" ${client.plan === "Vitalicio" ? "selected" : ""}>Vitalicio - R$ 300,00</option></select></label>
      <label class="field"><span>Status</span><select name="status">${["Ativo", "Bloqueado"].map((status) => `<option ${client.status === status ? "selected" : ""}>${status}</option>`).join("")}</select></label>
      ${field("due", "Vencimento mensal", client.due || todayKey(new Date(Date.now() + 31 * 86400000)), "date")}
      <label class="field"><span>Valor</span><input id="platform-monthly" name="monthly" type="number" step="0.01" value="${client.plan === "Vitalicio" ? 300 : 50}" readonly></label>
      <label class="field"><span>Usuarios liberados</span><input name="users" value="Ilimitado" readonly></label>
    </form>
  `, async () => {
    const data = Object.fromEntries(new FormData($("#platform-client-form")));
    const plainPassword = String(data.password || "").trim();
    const payload = {
      ...client,
      ...data,
      login: data.login || data.email,
      plan: data.plan === "Vitalicio" ? "Vitalicio" : "Mensal",
      monthly: data.plan === "Vitalicio" ? 300 : 50,
      status: data.status === "Bloqueado" ? "Bloqueado" : "Ativo",
      users: "Ilimitado",
    };
    delete payload.password;
    if (plainPassword) payload.passwordHash = await hashPassword(plainPassword);
    state.platformClients = state.platformClients || [];
    if (id) Object.assign(client, payload);
    else {
      const clientId = uid("pc");
      state.platformClients.unshift({ ...payload, id: clientId });
      writeClientStore(clientId, createClientStore(false));
    }
    saveState(id ? "Cliente PDV alterado" : "Cliente PDV cadastrado", payload.storeName);
    closeModal();
    render();
    if (!id) showMessage("Cliente cadastrado", `Login: ${payload.login}. Senha inicial: ${plainPassword}`, "success");
  });
  $("#platform-plan")?.addEventListener("change", (event) => {
    const valueInput = $("#platform-monthly");
    if (valueInput) valueInput.value = event.target.value === "Vitalicio" ? 300 : 50;
  });
}

function togglePlatformClientStatus(id) {
  const client = (state.platformClients || []).find((item) => item.id === id);
  if (!client) return;
  client.status = client.status === "Bloqueado" ? "Ativo" : "Bloqueado";
  saveState("Status de cliente PDV alterado", `${client.storeName}: ${client.status}`);
  render();
}

function deletePlatformClient(id) {
  const client = (state.platformClients || []).find((item) => item.id === id);
  if (!client) return;
  confirmModal("Excluir cliente", `Deseja excluir o cliente "${client.storeName}" do sistema?`, () => {
    state.platformClients = state.platformClients.filter((item) => item.id !== id);
    localStorage.removeItem(clientStoreKey(id));
    saveState("Cliente PDV excluido", client.storeName);
    render();
  }, "Excluir");
}

function renewPlatformClient(id) {
  const client = (state.platformClients || []).find((item) => item.id === id);
  if (!client) return;
  if (client.plan === "Vitalicio") {
    showMessage("Plano vitalicio", "Cliente vitalicio nao precisa renovar.", "info");
    return;
  }
  const base = daysUntilDue(client.due) > 0 ? new Date(client.due) : new Date();
  base.setDate(base.getDate() + 31);
  client.due = todayKey(base);
  client.status = "Ativo";
  saveState("Cliente PDV renovado", `${client.storeName} renovado ate ${shortDate.format(new Date(client.due))}`);
  render();
}

function platformClientWhatsapp(id) {
  const client = (state.platformClients || []).find((item) => item.id === id);
  if (!client) return;
  const expiryText = client.plan === "Vitalicio" ? "Acesso vitalicio" : `Vencimento: ${shortDate.format(new Date(client.due))}`;
  const text = encodeURIComponent(`Ola, ${client.owner}! Seu acesso ao PDV FluxoCaixa esta como: ${client.status}. Plano: ${client.plan}. Login: ${client.login}. ${expiryText}. Por seguranca, a senha nao e enviada por mensagem; redefina no painel se precisar.`);
  window.open(`https://wa.me/${client.phone}?text=${text}`, "_blank");
}

function exportPlatformClients() {
  const rows = state.platformClients || [];
  if (!rows.length) return notifyError("Sem clientes para exportar.");
  const headers = ["storeName", "owner", "phone", "email", "login", "city", "plan", "status", "due", "monthly", "users"];
  const csv = [headers.join(";"), ...rows.map((row) => headers.map((header) => `"${String(row[header] ?? "").replaceAll('"', '""')}"`).join(";"))].join("\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `clientes-pdv-${todayKey()}.csv`);
  saveState("Clientes PDV exportados", `${rows.length} registros`);
}

function userForm() {
  openModal("Novo usuario", `<form id="user-form" class="form-grid">${field("name", "Nome", "")}${field("email", "E-mail", "")}<label class="field"><span>Senha</span><input name="password" type="text" value="${randomPassword()}" autocomplete="new-password"></label><label class="field"><span>Permissao</span><select name="role"><option value="funcionario">Funcionario</option><option value="admin">Administrador</option></select></label>${field("commission", "Comissao %", 0, "number")}</form>`, async () => {
    const data = Object.fromEntries(new FormData($("#user-form")));
    const password = String(data.password || "").trim();
    delete data.password;
    state.users.unshift({ id: uid("u"), ...data, passwordHash: await hashPassword(password), commission: Number(data.commission) });
    saveState("Usuario criado", data.name);
    closeModal();
    render();
    showMessage("Usuario criado", `Login: ${data.email}. Senha inicial: ${password}`, "success");
  });
}

function financeForm() {
  openModal("Nova conta a pagar", `<form id="finance-form" class="form-grid">${field("name", "Descricao", "")}${field("value", "Valor", 0, "number")}${field("due", "Vencimento", todayKey(), "date")}${field("category", "Categoria", "Despesa")}<label class="field"><span>Status</span><select name="status"><option>Pendente</option><option>Pago</option></select></label></form>`, () => {
    const data = Object.fromEntries(new FormData($("#finance-form")));
    state.payables.unshift({ id: uid("pg"), ...data, value: Number(data.value) });
    saveState("Conta cadastrada", data.name);
    closeModal();
    render();
  });
}

function quoteForm() {
  openModal("Novo orcamento", `<form id="quote-form" class="form-grid"><label class="field"><span>Cliente</span><select name="clientId">${state.clients.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}</select></label><label class="field"><span>Produto</span><select name="productId">${state.products.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("")}</select></label>${field("qty", "Quantidade", 1, "number")}</form>`, () => {
    const data = Object.fromEntries(new FormData($("#quote-form")));
    const product = productById(data.productId);
    const qty = Number(data.qty);
    state.quotes.unshift({ id: uid("o"), clientId: data.clientId, createdAt: new Date().toISOString(), total: product.price * qty, status: "Aberto", items: [{ productId: product.id, qty }] });
    saveState("Orcamento criado", clientById(data.clientId)?.name || "");
    closeModal();
    render();
  });
}

function quoteToSale(id) {
  const quote = state.quotes.find((item) => item.id === id);
  state.cart = quote.items.map((item) => {
    const product = productById(item.productId);
    return { productId: product.id, name: product.name, price: product.price, cost: product.cost, qty: item.qty, itemDiscount: 0, itemSurcharge: 0 };
  });
  state.pos.attendanceType = "Balcao";
  state.pos.tableNumber = "";
  state.pos.travelName = "";
  state.pos.travelAddress = "";
  state.pos.debtorName = "";
  quote.status = "Convertido";
  state.currentView = "pos";
  saveState("Orcamento convertido", id);
  render();
}

function field(name, label, value, type = "text") {
  return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" step="0.01" value="${escapeHtml(value)}"></label>`;
}

function openModal(title, body, onSave) {
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop">
      <section class="modal">
        <header><h2>${title}</h2><button class="btn icon ghost" data-close-modal>X</button></header>
        <main>${body}</main>
        <footer><button class="btn ghost" data-close-modal>Cancelar</button><button class="btn primary" data-save-modal>Salvar</button></footer>
      </section>
    </div>
  `;
  document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
  $("[data-save-modal]").addEventListener("click", async () => {
    await onSave();
  });
}

function showMessage(title, message, type = "info") {
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop soft-backdrop">
      <section class="message-modal ${type}">
        <div class="message-icon">${type === "danger" ? "!" : type === "success" ? "OK" : "i"}</div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(message)}</p>
        <button class="btn primary" data-close-modal>Entendi</button>
      </section>
    </div>
  `;
  document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
}

function confirmModal(title, message, onConfirm, confirmText = "Confirmar") {
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop soft-backdrop">
      <section class="message-modal warn">
        <div class="message-icon">?</div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(message)}</p>
        <div class="message-actions">
          <button class="btn ghost" data-close-modal>Cancelar</button>
          <button class="btn danger" data-confirm-modal>${escapeHtml(confirmText)}</button>
        </div>
      </section>
    </div>
  `;
  document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
  $("[data-confirm-modal]")?.addEventListener("click", async () => {
    await onConfirm();
    closeModal();
  });
}

function notifyError(message) {
  showMessage("Atencao", message, "danger");
}

function closeModal() {
  $("#modal-root").innerHTML = "";
}

function exportCsv(type) {
  const maps = {
    vendas: state.sales.map((s) => ({ id: s.id, data: s.at, pagamento: s.payment, status: s.status, total: s.total })),
    movimentacoes: state.stockMoves,
    receber: state.receivables,
    pagar: state.payables,
  };
  const rows = maps[type] || [];
  if (!rows.length) return notifyError("Sem dados para exportar.");
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(";"), ...rows.map((row) => headers.map((header) => `"${String(row[header] ?? "").replaceAll('"', '""')}"`).join(";"))].join("\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${type}-${todayKey()}.csv`);
  saveState("Arquivo exportado", type);
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

setInterval(() => {
  saveState("Backup automatico", "Persistencia local atualizada");
}, 120000);

window.addEventListener("online", () => {
  saveState("Sincronizacao", "Conexao restaurada; dados locais prontos para envio");
  render();
});
window.addEventListener("offline", render);

render();
