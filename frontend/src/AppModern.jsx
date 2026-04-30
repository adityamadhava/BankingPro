import { Activity, Landmark, LogOut, ShieldCheck, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Button from "./components/Button";
import Card from "./components/Card";
import SidebarItem from "./components/SidebarItem";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

async function api(path, method = "GET", body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function decodeToken(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

function StatusPill({ status }) {
  const isSuccess = status.toLowerCase() === 'completed' || status.toLowerCase() === 'success';
  return <span className={`status-pill ${isSuccess ? 'success' : 'pending'}`}>{status}</span>;
}

export default function AppModern() {
  const [authView, setAuthView] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [accounts, setAccounts] = useState([]);
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState(1000);
  const [transferTxId, setTransferTxId] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [txPage, setTxPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminAccounts, setAdminAccounts] = useState([]);
  const [adminTransactions, setAdminTransactions] = useState([]);
  const [status, setStatus] = useState("Ready");

  const payload = useMemo(() => decodeToken(token), [token]);
  const isAdmin = payload?.role === "admin";
  const totalBalance = useMemo(() => accounts.reduce((s, a) => s + Number(a.balance || 0), 0), [accounts]);

  useEffect(() => {
    if (!token) return;
    loadAccounts();
    loadTransactions(1);
    if (isAdmin) loadAdminOverview();
  }, [token, isAdmin]);

  async function register() {
    try {
      await api("/auth/register", "POST", { name: "User Demo", email, password });
      setStatus("Registration successful. Please go to Login.");
      setAuthView("login");
    } catch (e) {
      setStatus(e.message);
    }
  }
  async function login() {
    try {
      await api("/auth/login", "POST", { email, password });
      const message = "OTP sent to your email.";
      setStatus(message);
      window.alert(message);
    } catch (e) {
      setStatus(e.message);
    }
  }
  async function verifyLoginOtp() {
    try {
      const data = await api("/auth/verify-otp", "POST", { email, code: otp });
      setToken(data.token);
      setStatus("Login successful.");
    } catch (e) {
      setStatus(e.message);
    }
  }
  async function loadAccounts() {
    const data = await api("/accounts/me", "GET", undefined, token);
    setAccounts(data);
    if (!fromAccountId && data[0]) setFromAccountId(data[0]._id);
    if (!toAccountId && data[1]) setToAccountId(data[1]._id);
  }
  async function loadTransactions(page = 1) {
    const data = await api(`/transactions?page=${page}&limit=10`, "GET", undefined, token);
    setTxPage(page);
    setTransactions(data.items || []);
  }
  async function openAccount(type) {
    try {
      await api("/accounts/open", "POST", { type, initialBalance: 100000 }, token);
      await loadAccounts();
      setStatus(`${type} account opened.`);
    } catch (e) {
      setStatus(e.message);
    }
  }
  async function initiateTransfer() {
    try {
      const data = await api("/transfers/initiate", "POST", { fromAccountId, toAccountId, amount: Number(amount) }, token);
      setTransferTxId(data.transactionId);
      setStatus(data.requiresOtp ? "Transfer OTP sent to email." : "Transfer initiated.");
    } catch (e) {
      setStatus(e.message);
    }
  }
  async function confirmTransfer() {
    try {
      await api("/transfers/confirm", "POST", { transactionId: transferTxId, otp: otpCode }, token);
      setStatus("Transfer completed.");
      await loadAccounts();
      await loadTransactions(txPage);
    } catch (e) {
      setStatus(e.message);
    }
  }
  async function loadAdminOverview() {
    const [users, allAccounts, allTransactions] = await Promise.all([
      api("/admin/users", "GET", undefined, token),
      api("/admin/accounts", "GET", undefined, token),
      api("/admin/transactions", "GET", undefined, token)
    ]);
    setAdminUsers(users);
    setAdminAccounts(allAccounts);
    setAdminTransactions(allTransactions);
  }

  if (!token) {
    return (
      <div className="app-container">
        <div className="auth-grid">
          <div className="glass-panel auth-header">
            <p className="auth-subtitle">Secured Financial Engine</p>
            <h1 className="auth-title">
              {authView === "login" ? "Secure Login with OTP" : "Create New Account"}
            </h1>
          </div>
          <div className="glass-panel auth-form">
            <div className="form-group">
              <input className="app-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" />
              <input className="app-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
              {authView === "login" && (
                <input className="app-input" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="One-Time Password (OTP)" />
              )}
            </div>
            {authView === "login" ? (
              <div className="action-grid">
                <Button variant="secondary" onClick={() => setAuthView("register")}>Register</Button>
                <Button onClick={login}>Send OTP</Button>
                <Button className="action-full" style={{ marginTop: '8px' }} onClick={verifyLoginOtp}>Verify OTP & Login</Button>
              </div>
            ) : (
              <div className="action-grid">
                <Button variant="secondary" onClick={() => setAuthView("login")}>Back to Login</Button>
                <Button onClick={register}>Create Account</Button>
              </div>
            )}
            <div className="status-msg">{status}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="dashboard-layout">
        <aside className="glass-panel">
          <nav className="sidebar-nav">
            <div onClick={() => setActiveTab("dashboard")}>
              <SidebarItem icon={Landmark} label="Overview" active={activeTab === "dashboard"} />
            </div>
            <div onClick={() => setActiveTab("transactions")}>
              <SidebarItem icon={Activity} label="Transactions" active={activeTab === "transactions"} />
            </div>
            <div onClick={() => setActiveTab("accounts")}>
              <SidebarItem icon={Wallet} label="Accounts" active={activeTab === "accounts"} />
            </div>
            {isAdmin && (
              <div onClick={() => setActiveTab("admin")}>
                <SidebarItem icon={ShieldCheck} label="Admin Panel" active={activeTab === "admin"} />
              </div>
            )}
          </nav>
        </aside>

        <main className="main-content">
          <header className="glass-panel header-panel">
            <h2 className="header-title">Banking Pro</h2>
            <button className="logout-btn" onClick={() => setToken("")} title="Logout">
              <LogOut size={20} />
            </button>
          </header>

          <section className="stats-grid">
            <Card title="Total Balance"><div className="stat-value">₹ {totalBalance.toLocaleString()}</div></Card>
            <Card title="Open Accounts"><div className="stat-value" style={{ color: 'var(--text-main)' }}>{accounts.length}</div></Card>
            <Card title="Total Transactions"><div className="stat-value" style={{ color: 'var(--text-main)' }}>{transactions.length}</div></Card>
          </section>

          {activeTab === "transactions" && (
            <Card
              title="Recent Transactions"
              right={
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button variant="secondary" onClick={() => loadTransactions(Math.max(1, txPage - 1))}>Prev</Button>
                  <Button variant="secondary" onClick={() => loadTransactions(txPage + 1)}>Next</Button>
                </div>
              }
            >
              <div className="tx-list">
                {transactions.map((t) => (
                  <div key={t._id} className="tx-item">
                    <span style={{ fontWeight: 600 }}>₹ {t.amount}</span>
                    <StatusPill status={t.status} />
                  </div>
                ))}
                {transactions.length === 0 && <div className="status-msg">No transactions found.</div>}
              </div>
            </Card>
          )}

          {activeTab === "accounts" && (
            <Card title="Account Management" subtitle="Manage your accounts and transfer funds seamlessly.">
              <div className="admin-grid">
                <div className="form-group" style={{ gap: '12px' }}>
                  <h4 style={{ marginBottom: '8px', color: 'var(--text-muted)' }}>Open New Account</h4>
                  <Button variant="secondary" onClick={() => openAccount("savings")}>Open Savings Account</Button>
                  <Button variant="secondary" onClick={() => openAccount("current")}>Open Current Account</Button>
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <h4 style={{ marginBottom: '8px', color: 'var(--text-muted)' }}>Domestic Transfer</h4>
                  <select className="app-input app-select" value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)}>
                    <option value="">Select Sending Account</option>
                    {accounts.map((a) => <option key={a._id} value={a._id}>{a.accountNumber} ({a.type})</option>)}
                  </select>
                  <select className="app-input app-select" value={toAccountId} onChange={(e) => setToAccountId(e.target.value)}>
                    <option value="">Select Receiving Account</option>
                    {accounts.map((a) => <option key={a._id} value={a._id}>{a.accountNumber} ({a.type})</option>)}
                  </select>
                  <input className="app-input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (INR)" />

                  <div className="action-grid" style={{ marginTop: '8px' }}>
                    <Button onClick={initiateTransfer}>Initiate Transfer</Button>
                  </div>

                  {(status.includes('OTP sent') || transferTxId) && (
                    <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-color)' }}>
                      <div className="form-group">
                        <input className="app-input" value={transferTxId} onChange={(e) => setTransferTxId(e.target.value)} placeholder="Transfer Transaction ID" />
                        <input className="app-input" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="Enter Transfer OTP" />
                        <Button variant="secondary" onClick={confirmTransfer}>Confirm Transaction</Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {isAdmin && activeTab === "admin" && (
            <div className="admin-grid">
              <Card title={`Users (${adminUsers.length})`}>
                <div className="admin-list">
                  {adminUsers.map((u) => <div key={u._id} className="admin-item">{u.email}</div>)}
                </div>
              </Card>
              <Card title={`Accounts (${adminAccounts.length})`}>
                <div className="admin-list">
                  {adminAccounts.map((a) => <div key={a._id} className="admin-item">{a.accountNumber}</div>)}
                </div>
              </Card>
              <Card title={`Transfers (${adminTransactions.length})`}>
                <div className="admin-list">
                  {adminTransactions.map((t) => <div key={t._id} className="admin-item">₹ {t.amount}</div>)}
                </div>
              </Card>
            </div>
          )}

          <div className="status-msg" style={{ marginTop: '0' }}>{status}</div>
        </main>
      </div>
    </div>
  );
}
