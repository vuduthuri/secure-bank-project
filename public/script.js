// ================= POPUP =================
function showMessage(msg, isError = false) {
  const box = document.createElement("div");
  box.innerText = msg;

  box.style.position = "fixed";
  box.style.top = "20px";
  box.style.right = "20px";
  box.style.padding = "12px 20px";
  box.style.background = isError ? "#ff4d4d" : "#4CAF50";
  box.style.color = "white";
  box.style.borderRadius = "8px";

  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3000);
}

// ================= LOAD DASHBOARD =================
async function loadDashboard() {
  try {
    const res = await fetch("/dashboard");
    const data = await res.json();

    if (data.error) {
      window.location = "index.html";
      return;
    }

    // 👤 User name
    document.getElementById("userEmail").innerText = "Welcome User";

    // 💰 Balance animation
    document.getElementById("balance").innerText = "₹" + data.balance;

    // 📜 Transactions
    const list = document.getElementById("transactions");
    list.innerHTML = "";

    data.transactions.forEach(t => {
      const li = document.createElement("li");
      li.innerText = t;
      list.appendChild(li);
    });

  } catch {
    showMessage("Error loading dashboard", true);
  }
}

// ================= TRANSFER =================
async function transfer() {
  const to = document.getElementById("to").value.trim();
  const amount = parseInt(document.getElementById("amount").value);

  if (!to || !amount || amount <= 0) {
    return showMessage("Enter valid details", true);
  }

  // 🔐 OTP
  const otp = Math.floor(1000 + Math.random() * 9000);
  alert("Your OTP: " + otp);

  const userOtp = prompt("Enter OTP:");
  if (parseInt(userOtp) !== otp) {
    return showMessage("Wrong OTP ❌", true);
  }

  const res = await fetch("/transfer", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ to, amount })
  });

  const data = await res.json();

  if (data.message) {
    showMessage("Transfer successful 💸");

    document.getElementById("to").value = "";
    document.getElementById("amount").value = "";
  } else {
    showMessage(data.error, true);
  }

  loadDashboard();
}

// ================= ADD MONEY =================
async function addMoney() {
  const amount = parseInt(document.getElementById("addAmount").value);

  if (!amount || amount <= 0) {
    return showMessage("Enter valid amount", true);
  }

  const res = await fetch("/add-money", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ amount })
  });

  const data = await res.json();

  if (data.message) {
    showMessage("Money added 💰");
    document.getElementById("addAmount").value = "";
    document.getElementById("addMoneyForm").style.display = "none";
  }

  loadDashboard();
}

// ================= QR =================
function openQR() {
  document.getElementById("qrModal").style.display = "flex";
}

function closeQR() {
  document.getElementById("qrModal").style.display = "none";
}

async function sendViaQR() {
  const to = document.getElementById("qrEmail").value.trim();
  const amount = parseInt(document.getElementById("qrAmount").value);

  if (!to || !amount || amount <= 0) {
    return showMessage("Enter valid QR details", true);
  }

  const res = await fetch("/transfer", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ to, amount })
  });

  const data = await res.json();

  showMessage(data.message || data.error);

  // clear inputs
  document.getElementById("qrEmail").value = "";
  document.getElementById("qrAmount").value = "";

  closeQR();
  loadDashboard();
}

// ================= SCROLL =================
function scrollToTransactions() {
  document.querySelector(".transaction-card")
    .scrollIntoView({ behavior: "smooth" });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.onscroll = function () {
  const up = document.getElementById("scrollUpBtn");
  const down = document.getElementById("scrollDownBtn");

  const scrollTop = window.scrollY;
  const pageHeight = document.body.scrollHeight - window.innerHeight;

  up.style.display = scrollTop > 100 ? "block" : "none";
  down.style.display = scrollTop < pageHeight - 50 ? "block" : "none";
};

// ================= TOGGLE =================
function toggleAddMoney() {
  const form = document.getElementById("addMoneyForm");
  form.style.display = form.style.display === "none" ? "block" : "none";
}

// ================= LOGOUT =================
async function logout() {
  await fetch("/logout");
  window.location = "index.html";
}

// ================= AUTO LOAD =================
if (window.location.pathname.includes("dashboard")) {
  loadDashboard();
}
// Open popup
function toggleAddMoney() {
  document.getElementById("addMoneyForm").style.display = "flex";
}

// Close popup
function closeAddMoney() {
  document.getElementById("addMoneyForm").style.display = "none";
}

// Quick amount buttons
function setAmount(value) {
  document.getElementById("addAmount").value = value;
}