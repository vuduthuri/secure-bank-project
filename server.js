const express = require("express");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const session = require("express-session");

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.use(session({
  secret: "bank_secret",
  resave: false,
  saveUninitialized: true
}));

// 📧 EMAIL SETUP (USE APP PASSWORD)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "lohithareddy435@gmail.com",
    pass: "YOUR_APP_PASSWORD"   // 🔥 replace this
  }
});

// Fake DB
let users = [];

// ================= SIGNUP =================
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  users.push({
    email,
    password: hashed,
    balance: 1000000,
    transactions: []
  });

  res.json({ message: "Signup successful" });
});

// ================= LOGIN =================
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);

  if (!user) return res.json({ error: "User not found" });

  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.json({ error: "Wrong password" });

  req.session.user = user.email;

  res.json({ message: "Login success" });
});

// ================= DASHBOARD =================
app.get("/dashboard", (req, res) => {
  if (!req.session.user) return res.json({ error: "Unauthorized" });

  const user = users.find(u => u.email === req.session.user);

  res.json({
    balance: user.balance,
    transactions: user.transactions
  });
});

// ================= TRANSFER + EMAIL =================
app.post("/transfer", async (req, res) => {
  if (!req.session.user) return res.json({ error: "Unauthorized" });

  let { to, amount } = req.body;
  amount = parseInt(amount);

  const sender = users.find(u => u.email === req.session.user);
  let receiver = users.find(u => u.email === to);

  if (!amount || amount <= 0) {
    return res.json({ error: "Invalid amount" });
  }

  if (sender.balance < amount) {
    return res.json({ error: "Insufficient balance" });
  }

  // ⏱ TIMESTAMP
  const time = new Date().toLocaleString();

  // Deduct from sender
  sender.balance -= amount;
  sender.transactions.push(`Sent ₹${amount} to ${to} • ${time}`);

  // If receiver exists → update
  if (receiver) {
    receiver.balance += amount;
    receiver.transactions.push(`Received ₹${amount} from ${sender.email} • ${time}`);
  }

  // 📧 EMAIL
  const mailOptions = {
    from: "lohithareddy435@gmail.com",
    to: to,
    subject: "💰 Money Received - Secure Bank",
    html: `
      <h2>Transaction Alert</h2>
      <p>You have received <b>₹${amount}</b> from <b>${sender.email}</b></p>
      <p><b>Time:</b> ${time}</p>
      <p>If you are not registered, please signup to access funds.</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully");
  } catch (err) {
    console.log("❌ Email error:", err);
  }

  res.json({ message: "Transfer successful" });
});

// ================= ADD MONEY =================
app.post("/add-money", (req, res) => {
  if (!req.session.user) return res.json({ error: "Unauthorized" });

  let { amount } = req.body;
  amount = parseInt(amount);

  const user = users.find(u => u.email === req.session.user);

  if (!amount || amount <= 0) {
    return res.json({ error: "Invalid amount" });
  }

  const time = new Date().toLocaleString();

  user.balance += amount;
  user.transactions.push(`Added ₹${amount} • ${time}`);

  res.json({ message: "Money added successfully" });
});

// ================= LOGOUT =================
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.json({ message: "Logged out" });
});

// ================= SERVER =================
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});