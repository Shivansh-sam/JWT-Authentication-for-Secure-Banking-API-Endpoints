const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

// Secret key for JWT
const SECRET_KEY = "mysecretkey123";

// Dummy user (hardcoded)
const user = {
  username: "admin",
  password: "1234"
};

// Dummy account details
let account = {
  balance: 1000
};

// ===== Middleware to verify JWT token =====
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access Denied! Token missing." });
  }

  jwt.verify(token, SECRET_KEY, (err, decodedUser) => {
    if (err) {
      return res.status(403).json({ message: "Invalid Token." });
    }
    req.user = decodedUser;
    next();
  });
}

// ===== Login Route =====
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === user.username && password === user.password) {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: "1h" });
    return res.json({ message: "Login successful!", token });
  } else {
    return res.status(401).json({ message: "Invalid credentials!" });
  }
});

// ===== Protected Routes =====

// View balance
app.get("/balance", authenticateToken, (req, res) => {
  res.json({ balance: account.balance });
});

// Deposit money
app.post("/deposit", authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (amount <= 0) {
    return res.status(400).json({ message: "Deposit amount must be positive." });
  }
  account.balance += amount;
  res.json({ message: `Deposited ₹${amount} successfully.`, balance: account.balance });
});

// Withdraw money
app.post("/withdraw", authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (amount <= 0) {
    return res.status(400).json({ message: "Withdrawal amount must be positive." });
  }
  if (amount > account.balance) {
    return res.status(400).json({ message: "Insufficient balance!" });
  }
  account.balance -= amount;
  res.json({ message: `Withdrew ₹${amount} successfully.`, balance: account.balance });
});

// ===== Server Start =====
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
