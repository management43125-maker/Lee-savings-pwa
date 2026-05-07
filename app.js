const OWNER = "Lee chae min";
const CURRENCY = "KRW";

const balanceEl = document.getElementById("balance");
const historyEl = document.getElementById("history");
const amountEl = document.getElementById("amount");
const msgEl = document.getElementById("msg");

const depositBtn = document.getElementById("depositBtn");
const withdrawBtn = document.getElementById("withdrawBtn");
const resetBtn = document.getElementById("resetBtn");

const STORAGE_KEY = "lee-chae-min-savings-krw-v1";

function formatKRW(value) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 0
  }).format(value);
}

function nowString() {
  return new Date().toLocaleString("ko-KR");
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { owner: OWNER, currency: CURRENCY, balance: 0, history: [] };
  try {
    const parsed = JSON.parse(raw);
    // basic validation / defaults
    return {
      owner: parsed.owner ?? OWNER,
      currency: parsed.currency ?? CURRENCY,
      balance: Number.isFinite(parsed.balance) ? parsed.balance : 0,
      history: Array.isArray(parsed.history) ? parsed.history : []
    };
  } catch {
    return { owner: OWNER, currency: CURRENCY, balance: 0, history: [] };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function render() {
  balanceEl.textContent = formatKRW(state.balance);

  historyEl.innerHTML = "";
  if (state.history.length === 0) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="muted">No transactions yet</span><span class="muted">—</span>`;
    historyEl.appendChild(li);
    return;
  }

  for (const tx of state.history) {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>
        <strong>${tx.type}</strong> ${formatKRW(tx.amount)}
        <span class="muted">· ${tx.time}</span>
      </span>
      <span class="muted">Bal: ${formatKRW(tx.balanceAfter)}</span>
    `;
    historyEl.appendChild(li);
  }
}

function setMsg(text) {
  msgEl.textContent = text;
}

function getAmount() {
  const val = Number(amountEl.value);
  if (!Number.isInteger(val) || val <= 0) return null;
  return val;
}

function addTx(type, amount) {
  state.history.unshift({
    type,
    amount,
    time: nowString(),
    balanceAfter: state.balance
  });
  // keep last 30
  state.history = state.history.slice(0, 30);
}

let state = loadState();
render();

depositBtn.addEventListener("click", () => {
  const amount = getAmount();
  if (amount === null) return setMsg("Enter a valid whole amount in KRW (e.g. 10000).");

  state.balance += amount;
  addTx("Deposit", amount);
  saveState();
  render();
  setMsg(`Deposited ${formatKRW(amount)}.`);
  amountEl.value = "";
});

withdrawBtn.addEventListener("click", () => {
  const amount = getAmount();
  if (amount === null) return setMsg("Enter a valid whole amount in KRW (e.g. 10000).");

  if (amount > state.balance) {
    return setMsg("Insufficient funds. Withdrawal would make balance negative.");
  }

  state.balance -= amount;
  addTx("Withdraw", amount);
  saveState();
  render();
  setMsg(`Withdrew ${formatKRW(amount)}.`);
  amountEl.value = "";
});

resetBtn.addEventListener("click", () => {
  if (!confirm("Reset balance and history?")) return;
  state = { owner: OWNER, currency: CURRENCY, balance: 0, history: [] };
  saveState();
  render();
  setMsg("Account reset.");
});window.addEventListener("load", () => {
  const splash = document.getElementById("splash");
  if (splash) splash.style.display = "none";
});window.addEventListener("load", () => {
  const splash = document.getElementById("splash");
  if (splash) splash.style.display = "none";
});