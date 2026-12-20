let balance = 3500;
const transactions = [];
const knownRecipients = ["mae@email.com", "amigo@email.com"];

let accountLocked = false;
let pendingPix = null;

const balanceEl = document.getElementById("balance");
const recipientInput = document.getElementById("recipient");
const amountInput = document.getElementById("amount");
const sendBtn = document.getElementById("send-btn");
const historyList = document.getElementById("history-list");
const riskScoreEl = document.getElementById("risk-score");
const riskReasonsEl = document.getElementById("risk-reasons");
const riskBarEl = document.getElementById("risk-bar");

const alertModal = document.getElementById("alert-modal");
const pressureBtn = document.getElementById("pressure-btn");
const safeBtn = document.getElementById("safe-btn");
const pinArea = document.getElementById("pin-area");
const pinInput = document.getElementById("pin");
const confirmPinBtn = document.getElementById("confirm-pin-btn");

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(message, type = "") {
  toastEl.textContent = message;
  toastEl.className = `toast ${type}`;
  toastEl.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3500);
}

function formatMoney(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function calculateRisk(recipient, amount) {
  let score = 0;
  const reasons = [];

  if (!knownRecipients.includes(recipient)) {
    score += 30;
    reasons.push("Destinatário novo (+30)");
  }

  if (amount >= 1000) {
    score += 30;
    reasons.push("Valor alto, acima de R$ 1.000 (+30)");
  } else if (amount >= 500) {
    score += 20;
    reasons.push("Valor acima de R$ 500 (+20)");
  }

  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  const recent = transactions.filter((t) => t.time > tenMinutesAgo).length;

  if (recent >= 2) {
    score += 35;
    reasons.push("Terceiro Pix em menos de 10 minutos (+35)");
  } else if (recent === 1) {
    score += 15;
    reasons.push("Segundo Pix em menos de 10 minutos (+15)");
  }

  const hour = new Date().getHours();
  if (hour >= 22 || hour < 6) {
    score += 15;
    reasons.push("Horário de madrugada (+15)");
  }

  if (amount > balance * 0.5) {
    score += 20;
    reasons.push("Valor maior que metade do saldo (+20)");
  }

  return { score: Math.min(score, 100), reasons };
}

function renderRisk() {
  const recipient = recipientInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!recipient || isNaN(amount) || amount <= 0) {
    riskScoreEl.textContent = "Preencha o Pix para analisar.";
    riskScoreEl.className = "";
    riskBarEl.style.width = "0%";
    riskReasonsEl.innerHTML = "";
    return;
  }

  const { score, reasons } = calculateRisk(recipient, amount);
  const level = score >= 70 ? "ALTO" : score >= 40 ? "MÉDIO" : "BAIXO";

  riskScoreEl.textContent = `Risco ${level} — ${score}/100`;
  riskScoreEl.className =
    score >= 70 ? "risk-high" : score >= 40 ? "risk-medium" : "risk-low";

  riskBarEl.style.width = `${score}%`;
  riskBarEl.style.background =
    score >= 70 ? "#dc2626" : score >= 40 ? "#d97706" : "#059669";

  riskReasonsEl.innerHTML = reasons.map((r) => `<li>${r}</li>`).join("");
}

function renderHistory() {
  if (transactions.length === 0) {
    historyList.innerHTML = '<li class="empty">Nenhuma transação ainda.</li>';
    return;
  }

  historyList.innerHTML = transactions
    .map((t) => `<li>Pix de ${formatMoney(t.amount)} para ${t.recipient}</li>`)
    .join("");
}

function executePix(recipient, amount) {
  balance -= amount;
  transactions.unshift({ recipient, amount, time: Date.now() });

  balanceEl.textContent = formatMoney(balance);
  renderHistory();

  recipientInput.value = "";
  amountInput.value = "";
  renderRisk();

  showToast(`Pix de ${formatMoney(amount)} enviado com sucesso.`, "success");
}

function lockAccount() {
  accountLocked = true;
  pendingPix = null;
  alertModal.hidden = true;
  sendBtn.disabled = true;
  sendBtn.textContent = "Indisponível no momento";
  showToast(
    "Serviço temporariamente instável. Tente novamente mais tarde.",
    "error"
  );
}

function sendPix() {
  if (accountLocked) {
    showToast(
      "Serviço temporariamente instável. Tente novamente mais tarde.",
      "error"
    );
    return;
  }

  const recipient = recipientInput.value.trim();
  const amount = parseFloat(amountInput.value);

  if (!recipient) {
    showToast("Informe a chave Pix do destinatário.", "error");
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    showToast("Informe um valor válido.", "error");
    return;
  }

  if (amount > balance) {
    showToast("Saldo insuficiente.", "error");
    return;
  }

  const { score } = calculateRisk(recipient, amount);
  if (score >= 70) {
    pendingPix = { recipient, amount };
    pinArea.hidden = true;
    pinInput.value = "";
    alertModal.hidden = false;
    return;
  }

  executePix(recipient, amount);
}

pressureBtn.addEventListener("click", lockAccount);

safeBtn.addEventListener("click", () => {
  pinArea.hidden = false;
  pinInput.focus();
});

confirmPinBtn.addEventListener("click", () => {
  if (pinInput.value === "9999") {
    lockAccount();
    return;
  }

  if (pinInput.value === "1234" && pendingPix) {
    const { recipient, amount } = pendingPix;
    pendingPix = null;
    alertModal.hidden = true;
    executePix(recipient, amount);
    return;
  }

  showToast("Senha incorreta.", "error");
});

// ---- Cenários de demonstração (Passo 6B) ----

function resetDemo() {
  balance = 3500;
  transactions.length = 0;
  accountLocked = false;
  pendingPix = null;
  alertModal.hidden = true;
  pinArea.hidden = true;
  pinInput.value = "";
  sendBtn.disabled = false;
  sendBtn.textContent = "Enviar Pix";
  recipientInput.value = "";
  amountInput.value = "";
  balanceEl.textContent = formatMoney(balance);
  renderHistory();
  renderRisk();
}

function loadNormalScenario() {
  resetDemo();
  recipientInput.value = "mae@email.com";
  amountInput.value = "50";
  renderRisk();
  showToast("Cenário de uso normal carregado. Clique em Enviar Pix.");
}

function loadScamScenario() {
  resetDemo();
  const now = Date.now();
  transactions.push(
    { recipient: "desconhecido@email.com", amount: 600, time: now - 4 * 60 * 1000 },
    { recipient: "desconhecido@email.com", amount: 600, time: now - 2 * 60 * 1000 }
  );
  balance = 2300;
  balanceEl.textContent = formatMoney(balance);
  renderHistory();
  recipientInput.value = "desconhecido@email.com";
  amountInput.value = "600";
  renderRisk();
  showToast("Dois Pix já foram enviados. Tente enviar o terceiro.", "error");
}

document.getElementById("scenario-normal").addEventListener("click", loadNormalScenario);
document.getElementById("scenario-scam").addEventListener("click", loadScamScenario);
document.getElementById("scenario-reset").addEventListener("click", resetDemo);

sendBtn.addEventListener("click", sendPix);
recipientInput.addEventListener("input", renderRisk);
amountInput.addEventListener("input", renderRisk);
balanceEl.textContent = formatMoney(balance);