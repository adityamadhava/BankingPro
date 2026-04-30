import { Activity, Landmark, LogOut, ShieldCheck, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Button from "./components/Button";
import Card from "./components/Card";
import SidebarItem from "./components/SidebarItem";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100";

async function api(path, method = "GET", body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function StatusPill({ status }) {
  const map = {
    completed: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-700",
    active: "bg-emerald-100 text-emerald-700",
    flagged: "bg-rose-100 text-rose-700",
    failed: "bg-rose-100 text-rose-700",
    frozen: "bg-rose-100 text-rose-700"
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${map[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}

function decodeToken(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

export default function App() {
  const [email, setEmail] = useState("admin@123.com");
  const [password, setPassword] = useState("admin@123.in");
  const [otp, setOtp] = useState("");
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [accounts, setAccounts] = useState([]);
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState(1000);
  const [transferTxId, setTransferTxId] = useState("");
  const [txPage, setTxPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminAccounts, setAdminAccounts] = useState([]);
  const [adminTransactions, setAdminTransactions] = useState([]);
  const [status, setStatus] = useState("Ready");

  const loggedIn = useMemo(() => Boolean(token), [token]);
  const tokenPayload = useMemo(() => decodeToken(token), [token]);
  const isAdmin = tokenPayload?.role === "admin";
  const totalBalance = useMemo(() => accounts.reduce((sum, a) => sum + Number(a.balance || 0), 0), [accounts]);

  useEffect(() => {
    if (!loggedIn) return;
    loadAccounts();
    loadTransactions(1);
    if (isAdmin) loadAdminOverview();
  }, [loggedIn, isAdmin]);

  async function register() {
    try {
      await api("/auth/register", "POST", { name: "User Demo", email, password });
      setStatus("Registered successfully.");
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function login() {
    try {
      await api("/auth/login", "POST", { email, password });
      setStatus("OTP sent to your email.");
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

  async function openAccount(type) {
    try {
      await api("/accounts/open", "POST", { type, initialBalance: 100000 }, token);
      await loadAccounts();
      setStatus(`${type} account opened.`);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadAccounts() {
    try {
      const data = await api("/accounts/me", "GET", undefined, token);
      setAccounts(data);
      if (!fromAccountId && data[0]) setFromAccountId(data[0]._id);
      if (!toAccountId && data[1]) setToAccountId(data[1]._id);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function initiateTransfer() {
    try {
      const data = await api("/transfers/initiate", "POST", { fromAccountId, toAccountId, amount: Number(amount) }, token);
      setTransferTxId(data.transactionId);
      setStatus(data.requiresOtp ? "Transfer OTP generated. Check your email." : "Transfer initiated.");
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function confirmTransfer() {
    try {
      await api("/transfers/confirm", "POST", { transactionId: transferTxId, otp }, token);
      setStatus("Transfer completed.");
      await loadAccounts();
      await loadTransactions(txPage);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadTransactions(page = 1) {
    try {
      const data = await api(`/transactions?page=${page}&limit=10`, "GET", undefined, token);
      setTxPage(page);
      setTransactions(data.items);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadAdminOverview() {
    try {
      const [users, allAccounts, allTransactions] = await Promise.all([
        api("/admin/users", "GET", undefined, token),
        api("/admin/accounts", "GET", undefined, token),
        api("/admin/transactions", "GET", undefined, token)
      ]);
      setAdminUsers(users);
      setAdminAccounts(allAccounts);
      setAdminTransactions(allTransactions);
    } catch (e) {
      setStatus(e.message);
    }
  }

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-6 lg:px-8">
        <div className="mx-auto grid min-h-[92vh] w-full max-w-[1200px] items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="glass-panel p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-orange-600">ICICI Inspired Banking UI</p>
            <h1 className="mt-3 text-4xl font-extrabold text-slate-900">Secure Login with OTP</h1>
            <p className="mt-3 max-w-lg text-sm text-slate-600">Login with credentials and verify OTP from email.</p>
          </section>
          <section className="glass-panel p-6">
            <h2 className="text-2xl font-bold text-slate-900">Authenticate</h2>
            <div className="mt-5 space-y-3">
              <input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
              <input className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
              <input className={inputClass} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" />
            </div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={register}>Register</Button>
              <Button onClick={login}>Send OTP</Button>
              <Button className="sm:col-span-2 justify-center" onClick={verifyLoginOtp}>Verify OTP & Enter App</Button>
            </div>
            <div className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{status}</div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="glass-panel h-fit p-4 lg:sticky lg:top-6">
          <div className="mb-6 rounded-xl bg-orange-50 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-orange-600">ICICI Theme</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Banking Pro</h2>
          </div>
          <nav className="space-y-2">
            <div onClick={() => setActiveTab("dashboard")}><SidebarItem icon={Landmark} label="Dashboard" active={activeTab === "dashboard"} /></div>
            <div onClick={() => setActiveTab("accounts")}><SidebarItem icon={Wallet} label="Accounts" active={activeTab === "accounts"} /></div>
            <div onClick={() => setActiveTab("transactions")}><SidebarItem icon={Activity} label="Transactions" active={activeTab === "transactions"} /></div>
            {isAdmin && <div onClick={() => setActiveTab("admin")}><SidebarItem icon={ShieldCheck} label="Admin Panel" active={activeTab === "admin"} /></div>}
          </nav>
        </aside>

        <main className="space-y-6">
          <header className="glass-panel flex items-center justify-between p-4">
            <h1 className="text-2xl font-bold text-slate-900">Digital Banking Workspace</h1>
            <button className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200" onClick={() => setToken("")}>
              <LogOut size={17} />
            </button>
          </header>

          <section className="grid gap-6 md:grid-cols-3">
            <Card title="Total Balance"><p className="text-3xl font-extrabold text-slate-900">INR {totalBalance.toLocaleString()}</p></Card>
            <Card title="Accounts"><p className="text-3xl font-extrabold text-slate-900">{accounts.length}</p></Card>
            <Card title="Recent Transactions"><p className="text-3xl font-extrabold text-slate-900">{transactions.length}</p></Card>
          </section>

          {activeTab === "transactions" && (
            <Card title="Recent Transactions">
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <article key={tx._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Transfer #{tx._id.slice(-6)}</p>
                      <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">INR {Math.abs(Number(tx.amount)).toLocaleString()}</p>
                      <StatusPill status={tx.status} />
                    </div>
                  </article>
                ))}
              </div>
            </Card>
          )}

          {activeTab === "accounts" && (
            <Card title="Quick Actions">
              <div className="space-y-3">
                <Button className="w-full justify-center" onClick={initiateTransfer}>Transfer</Button>
                <select className={inputClass} value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)}>
                  <option value="">From Account</option>
                  {accounts.map((a) => <option key={a._id} value={a._id}>{a.accountNumber}</option>)}
                </select>
                <select className={inputClass} value={toAccountId} onChange={(e) => setToAccountId(e.target.value)}>
                  <option value="">To Account</option>
                  {accounts.map((a) => <option key={a._id} value={a._id}>{a.accountNumber}</option>)}
                </select>
                <input className={inputClass} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
                <input className={inputClass} value={transferTxId} onChange={(e) => setTransferTxId(e.target.value)} placeholder="Transaction ID" />
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={confirmTransfer}>Confirm</Button>
                  <Button variant="secondary" onClick={loadAccounts}>Refresh</Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => openAccount("savings")}>Open Savings</Button>
                  <Button variant="secondary" onClick={() => openAccount("current")}>Open Current</Button>
                </div>
              </div>
            </Card>
          )}

          {isAdmin && activeTab === "admin" && (
            <div className="grid gap-6 xl:grid-cols-3">
              <Card title={`Users (${adminUsers.length})`}>
                <div className="max-h-72 space-y-2 overflow-y-auto">{adminUsers.map((u) => <div key={u._id} className="rounded-lg bg-slate-50 px-3 py-2">{u.email}</div>)}</div>
              </Card>
              <Card title={`Accounts (${adminAccounts.length})`}>
                <div className="max-h-72 space-y-2 overflow-y-auto">{adminAccounts.map((a) => <div key={a._id} className="rounded-lg bg-slate-50 px-3 py-2">{a.accountNumber}</div>)}</div>
              </Card>
              <Card title={`Transactions (${adminTransactions.length})`}>
                <div className="max-h-72 space-y-2 overflow-y-auto">{adminTransactions.map((t) => <div key={t._id} className="rounded-lg bg-slate-50 px-3 py-2">INR {Number(t.amount).toLocaleString()}</div>)}</div>
                <div className="mt-3"><Button variant="secondary" className="w-full justify-center" onClick={loadAdminOverview}>Refresh Admin Data</Button></div>
              </Card>
            </div>
          )}

          <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{status}</div>
        </main>
      </div>
    </div>
  );
}
import { Activity, Landmark, LogOut, ShieldCheck, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Button from "./components/Button";
import Card from "./components/Card";
import SidebarItem from "./components/SidebarItem";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100";

async function api(path, method = "GET", body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function StatusPill({ status }) {
  const map = {
    completed: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-700",
    active: "bg-emerald-100 text-emerald-700",
    flagged: "bg-rose-100 text-rose-700",
    failed: "bg-rose-100 text-rose-700",
    frozen: "bg-rose-100 text-rose-700"
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${map[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}

function decodeToken(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

export default function App() {
  const [email, setEmail] = useState("admin@123.com");
  const [password, setPassword] = useState("admin@123.in");
  const [otp, setOtp] = useState("");
  const [token, setToken] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [accounts, setAccounts] = useState([]);
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState(1000);
  const [transferTxId, setTransferTxId] = useState("");
  const [txPage, setTxPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminAccounts, setAdminAccounts] = useState([]);
  const [adminTransactions, setAdminTransactions] = useState([]);
  const [status, setStatus] = useState("Ready");

  const loggedIn = useMemo(() => Boolean(token), [token]);
  const tokenPayload = useMemo(() => decodeToken(token), [token]);
  const isAdmin = tokenPayload?.role === "admin";
  const totalBalance = useMemo(() => accounts.reduce((sum, a) => sum + Number(a.balance || 0), 0), [accounts]);

  useEffect(() => {
    if (!loggedIn) return;
    loadAccounts();
    loadTransactions(1);
    if (isAdmin) loadAdminOverview();
  }, [loggedIn, isAdmin]);

  async function register() {
    try {
      await api("/auth/register", "POST", { name: "User Demo", email, password });
      setStatus("Registered successfully.");
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function login() {
    try {
      await api("/auth/login", "POST", { email, password });
      setStatus("OTP sent to your email.");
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

  async function openAccount(type) {
    try {
      await api("/accounts/open", "POST", { type, initialBalance: 100000 }, token);
      await loadAccounts();
      setStatus(`${type} account opened.`);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadAccounts() {
    try {
      const data = await api("/accounts/me", "GET", undefined, token);
      setAccounts(data);
      if (!fromAccountId && data[0]) setFromAccountId(data[0]._id);
      if (!toAccountId && data[1]) setToAccountId(data[1]._id);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function initiateTransfer() {
    try {
      const data = await api("/transfers/initiate", "POST", { fromAccountId, toAccountId, amount: Number(amount) }, token);
      setTransferTxId(data.transactionId);
      setStatus(data.requiresOtp ? "Transfer OTP generated. Check your email." : "Transfer initiated.");
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function confirmTransfer() {
    try {
      await api("/transfers/confirm", "POST", { transactionId: transferTxId, otp }, token);
      setStatus("Transfer completed.");
      await loadAccounts();
      await loadTransactions(txPage);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadTransactions(page = 1) {
    try {
      const data = await api(`/transactions?page=${page}&limit=10`, "GET", undefined, token);
      setTxPage(page);
      setTransactions(data.items);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadAdminOverview() {
    try {
      const [users, allAccounts, allTransactions] = await Promise.all([
        api("/admin/users", "GET", undefined, token),
        api("/admin/accounts", "GET", undefined, token),
        api("/admin/transactions", "GET", undefined, token)
      ]);
      setAdminUsers(users);
      setAdminAccounts(allAccounts);
      setAdminTransactions(allTransactions);
    } catch (e) {
      setStatus(e.message);
    }
  }

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-6 lg:px-8">
        <div className="mx-auto grid min-h-[92vh] w-full max-w-[1200px] items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="glass-panel p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-orange-600">ICICI Inspired Banking UI</p>
            <h1 className="mt-3 text-4xl font-extrabold text-slate-900">Secure Login with OTP</h1>
            <p className="mt-3 max-w-lg text-sm text-slate-600">Login with credentials and verify OTP from email.</p>
          </section>
          <section className="glass-panel p-6">
            <h2 className="text-2xl font-bold text-slate-900">Authenticate</h2>
            <div className="mt-5 space-y-3">
              <input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
              <input className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
              <input className={inputClass} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" />
            </div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={register}>Register</Button>
              <Button onClick={login}>Send OTP</Button>
              <Button className="sm:col-span-2 justify-center" onClick={verifyLoginOtp}>Verify OTP & Enter App</Button>
            </div>
            <div className="mt-4 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{status}</div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="glass-panel h-fit p-4 lg:sticky lg:top-6">
          <div className="mb-6 rounded-xl bg-orange-50 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-orange-600">ICICI Theme</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Banking Pro</h2>
          </div>
          <nav className="space-y-2">
            <div onClick={() => setActiveTab("dashboard")}><SidebarItem icon={Landmark} label="Dashboard" active={activeTab === "dashboard"} /></div>
            <div onClick={() => setActiveTab("accounts")}><SidebarItem icon={Wallet} label="Accounts" active={activeTab === "accounts"} /></div>
            <div onClick={() => setActiveTab("transactions")}><SidebarItem icon={Activity} label="Transactions" active={activeTab === "transactions"} /></div>
            {isAdmin && <div onClick={() => setActiveTab("admin")}><SidebarItem icon={ShieldCheck} label="Admin Panel" active={activeTab === "admin"} /></div>}
          </nav>
        </aside>

        <main className="space-y-6">
          <header className="glass-panel flex items-center justify-between p-4">
            <h1 className="text-2xl font-bold text-slate-900">Digital Banking Workspace</h1>
            <button className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200" onClick={() => setToken("")}>
              <LogOut size={17} />
            </button>
          </header>

          <section className="grid gap-6 md:grid-cols-3">
            <Card title="Total Balance"><p className="text-3xl font-extrabold text-slate-900">INR {totalBalance.toLocaleString()}</p></Card>
            <Card title="Accounts"><p className="text-3xl font-extrabold text-slate-900">{accounts.length}</p></Card>
            <Card title="Recent Transactions"><p className="text-3xl font-extrabold text-slate-900">{transactions.length}</p></Card>
          </section>

          {activeTab === "transactions" && (
            <Card title="Recent Transactions">
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <article key={tx._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Transfer #{tx._id.slice(-6)}</p>
                      <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">INR {Math.abs(Number(tx.amount)).toLocaleString()}</p>
                      <StatusPill status={tx.status} />
                    </div>
                  </article>
                ))}
              </div>
            </Card>
          )}

          {activeTab === "accounts" && (
            <Card title="Quick Actions">
              <div className="space-y-3">
                <Button className="w-full justify-center" onClick={initiateTransfer}>Transfer</Button>
                <select className={inputClass} value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)}>
                  <option value="">From Account</option>
                  {accounts.map((a) => <option key={a._id} value={a._id}>{a.accountNumber}</option>)}
                </select>
                <select className={inputClass} value={toAccountId} onChange={(e) => setToAccountId(e.target.value)}>
                  <option value="">To Account</option>
                  {accounts.map((a) => <option key={a._id} value={a._id}>{a.accountNumber}</option>)}
                </select>
                <input className={inputClass} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
                <input className={inputClass} value={transferTxId} onChange={(e) => setTransferTxId(e.target.value)} placeholder="Transaction ID" />
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={confirmTransfer}>Confirm</Button>
                  <Button variant="secondary" onClick={loadAccounts}>Refresh</Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={() => openAccount("savings")}>Open Savings</Button>
                  <Button variant="secondary" onClick={() => openAccount("current")}>Open Current</Button>
                </div>
              </div>
            </Card>
          )}

          {isAdmin && activeTab === "admin" && (
            <div className="grid gap-6 xl:grid-cols-3">
              <Card title={`Users (${adminUsers.length})`}>
                <div className="max-h-72 space-y-2 overflow-y-auto">{adminUsers.map((u) => <div key={u._id} className="rounded-lg bg-slate-50 px-3 py-2">{u.email}</div>)}</div>
              </Card>
              <Card title={`Accounts (${adminAccounts.length})`}>
                <div className="max-h-72 space-y-2 overflow-y-auto">{adminAccounts.map((a) => <div key={a._id} className="rounded-lg bg-slate-50 px-3 py-2">{a.accountNumber}</div>)}</div>
              </Card>
              <Card title={`Transactions (${adminTransactions.length})`}>
                <div className="max-h-72 space-y-2 overflow-y-auto">{adminTransactions.map((t) => <div key={t._id} className="rounded-lg bg-slate-50 px-3 py-2">INR {Number(t.amount).toLocaleString()}</div>)}</div>
                <div className="mt-3"><Button variant="secondary" className="w-full justify-center" onClick={loadAdminOverview}>Refresh Admin Data</Button></div>
              </Card>
            </div>
          )}

          <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{status}</div>
        </main>
      </div>
    </div>
  );
}
import {
  Activity,
  BarChart3,
  Bell,
  CreditCard,
  Home,
  Landmark,
  LogOut,
  Search,
  Settings,
  Wallet
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Button from "./components/Button";
import Card from "./components/Card";
import SidebarItem from "./components/SidebarItem";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";
const inputClass =
  "w-full rounded-xl border border-ocean-sand/30 bg-ocean-dark/35 px-3 py-2.5 text-sm text-ocean-mint placeholder:text-ocean-aqua/45 focus:border-ocean-sand focus:outline-none focus:ring-2 focus:ring-ocean-sand/25";

async function api(path, method = "GET", body, token) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function StatusPill({ status }) {
  const map = {
    completed: "bg-emerald-500/20 text-emerald-300",
    pending: "bg-amber-500/20 text-amber-300",
    active: "bg-emerald-500/20 text-emerald-300",
    flagged: "bg-rose-500/20 text-rose-300",
    failed: "bg-rose-500/20 text-rose-300",
    frozen: "bg-rose-500/20 text-rose-300"
  };
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${map[status] || "bg-slate-600/20 text-slate-200"}`}>
      {status}
    </span>
  );
}

export default function App() {
  const [email, setEmail] = useState("user@example.com");
  const [password, setPassword] = useState("Password@123");
  const [otp, setOtp] = useState("");
  const [token, setToken] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState(1000);
  const [transferTxId, setTransferTxId] = useState("");
  const [txPage, setTxPage] = useState(1);
  const [transactions, setTransactions] = useState([]);
  const [status, setStatus] = useState("Ready");

  const loggedIn = useMemo(() => Boolean(token), [token]);
  const totalBalance = useMemo(() => accounts.reduce((sum, a) => sum + Number(a.balance || 0), 0), [accounts]);

  const linePoints = useMemo(() => {
    const values = [...transactions].slice(0, 7).reverse().map((t) => Number(t.amount || 0));
    if (!values.length) return "0,80 50,55 100,60 150,40 200,45 250,35 300,20";
    const max = Math.max(...values, 1);
    return values
      .map((v, i) => {
        const x = (i / Math.max(values.length - 1, 1)) * 300;
        const y = 80 - (v / max) * 70;
        return `${x},${y}`;
      })
      .join(" ");
  }, [transactions]);

  const barValues = useMemo(() => {
    const base = [42, 68, 37, 56, 74];
    if (!transactions.length) return base;
    const scale = Math.min(95, 20 + transactions.length * 8);
    return base.map((v, idx) => Math.min(95, v + (scale % (idx + 4))));
  }, [transactions]);

  useEffect(() => {
    if (loggedIn) {
      loadAccounts();
      loadTransactions(1);
    }
  }, [loggedIn]);

  async function register() {
    try {
      await api("/auth/register", "POST", { name: "User Demo", email, password });
      setStatus("Registered. Generate OTP to continue.");
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function login() {
    try {
      const data = await api("/auth/login", "POST", { email, password });
      setStatus(`OTP generated. ${data.otp ? `Local OTP: ${data.otp}` : "Check backend logs."}`);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function verifyLoginOtp() {
    try {
      const data = await api("/auth/verify-otp", "POST", { email, code: otp });
      setToken(data.token);
      setStatus("Login successful. Welcome back.");
    } catch (e) {
      setStatus(e.message);
    }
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

  async function loadAccounts() {
    try {
      const data = await api("/accounts/me", "GET", undefined, token);
      setAccounts(data);
      if (!fromAccountId && data[0]) setFromAccountId(data[0]._id);
      if (!toAccountId && data[1]) setToAccountId(data[1]._id);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function initiateTransfer() {
    try {
      const data = await api("/transfers/initiate", "POST", { fromAccountId, toAccountId, amount: Number(amount) }, token);
      setTransferTxId(data.transactionId);
      setStatus(
        data.requiresOtp
          ? `Transfer OTP needed. ${data.otp ? `Local OTP: ${data.otp}` : "Check backend logs."}`
          : "Transfer initiated. Confirm to complete."
      );
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function confirmTransfer() {
    try {
      await api("/transfers/confirm", "POST", { transactionId: transferTxId, otp }, token);
      setStatus("Transfer completed successfully.");
      await loadAccounts();
      await loadTransactions(txPage);
    } catch (e) {
      setStatus(e.message);
    }
  }

  async function loadTransactions(page = 1) {
    try {
      const data = await api(`/transactions?page=${page}&limit=10`, "GET", undefined, token);
      setTxPage(page);
      setTransactions(data.items);
      setStatus(`Loaded transactions page ${page}.`);
    } catch (e) {
      setStatus(e.message);
    }
  }

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,#0F2F2F,#1F6F78,#D4A373)] px-4 py-6 lg:px-8">
        <div className="mx-auto grid min-h-[92vh] w-full max-w-[1200px] items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="glass-panel overflow-hidden bg-dusk p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-ocean-mint/80">FinBank Secure Access</p>
            <h1 className="mt-3 text-4xl font-extrabold text-white">Login with OTP Verification</h1>
            <p className="mt-3 max-w-lg text-sm text-ocean-mint/80">
              Sign in with email and password, generate your local OTP, then verify to access the banking dashboard.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-ocean-aqua/75">Security</p>
                <p className="mt-1 text-lg font-semibold text-ocean-mint">2FA Enabled</p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-ocean-aqua/75">Mode</p>
                <p className="mt-1 text-lg font-semibold text-ocean-mint">Local OTP</p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-xs text-ocean-aqua/75">Session</p>
                <p className="mt-1 text-lg font-semibold text-ocean-mint">Private</p>
              </div>
            </div>
          </section>

          <section className="glass-panel p-6">
            <h2 className="text-2xl font-bold text-ocean-mint">Authenticate</h2>
            <p className="mt-1 text-sm text-ocean-aqua/75">Register once, then login and verify OTP.</p>
            <div className="mt-5 space-y-3">
              <input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
              <input className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
              <input className={inputClass} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" />
            </div>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button variant="secondary" onClick={register}>Register</Button>
              <Button onClick={login}>Generate OTP</Button>
              <Button className="sm:col-span-2 justify-center" onClick={verifyLoginOtp}>Verify OTP & Enter App</Button>
            </div>
            <div className="mt-4 rounded-xl bg-ocean-dark/40 px-4 py-3 text-sm text-ocean-aqua">{status}</div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0F2F2F,#1F6F78,#D4A373)] px-4 py-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="glass-panel h-fit p-4 lg:sticky lg:top-6">
          <div className="mb-6 rounded-xl bg-ocean-secondary/70 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-ocean-aqua/70">FinBank</p>
            <h2 className="mt-1 text-2xl font-bold text-ocean-mint">Ocean Dusk</h2>
            <p className="mt-1 text-sm text-ocean-aqua/75">Premium banking workspace</p>
          </div>
          <nav className="space-y-2">
            <SidebarItem icon={Home} label="Dashboard" active />
            <SidebarItem icon={Landmark} label="Accounts" />
            <SidebarItem icon={Wallet} label="Transactions" />
            <SidebarItem icon={CreditCard} label="Cards" />
            <SidebarItem icon={BarChart3} label="Analytics" />
            <SidebarItem icon={Settings} label="Settings" />
          </nav>
          <div className="mt-5 rounded-xl bg-gradient-to-br from-ocean-primary/30 to-ocean-sand/20 p-4">
            <p className="text-xs text-ocean-aqua/80">Security Status</p>
            <p className="mt-1 font-semibold text-ocean-mint">2FA Active · OTP Local</p>
          </div>
        </aside>

        <main className="space-y-6 rounded-3xl bg-gradient-to-br from-ocean-secondary/70 via-ocean-primary/45 to-ocean-sand/45 p-3 md:p-5">
          <header className="glass-panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="relative w-full max-w-md">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ocean-aqua/60" />
              <input className={`${inputClass} pl-9`} placeholder="Search transactions, accounts..." />
            </div>
            <div className="flex items-center gap-3">
              <button className="grid h-11 w-11 place-items-center rounded-xl bg-ocean-sand/15 text-ocean-aqua hover:bg-ocean-sand/25">
                <Bell size={17} />
              </button>
              <button
                className="grid h-11 w-11 place-items-center rounded-xl bg-ocean-sand/15 text-ocean-aqua hover:bg-ocean-sand/25"
                onClick={() => setToken("")}
                title="Logout"
              >
                <LogOut size={17} />
              </button>
              <div className="flex items-center gap-3 rounded-xl bg-ocean-sand/15 px-3 py-2">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-ocean-accent to-ocean-sand text-sm font-bold text-white">
                  AM
                </div>
                <div>
                  <p className="text-sm font-semibold text-ocean-mint">Aditya M</p>
                  <p className="text-xs text-ocean-aqua/70">Personal</p>
                </div>
              </div>
            </div>
          </header>

          <section className="glass-panel overflow-hidden bg-dusk p-6">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-ocean-mint/75">Total Balance</p>
                <h1 className="mt-2 text-4xl font-extrabold text-white">INR {totalBalance.toLocaleString()}</h1>
                <p className="mt-2 text-sm text-ocean-mint/80">Calm control over your money, transfers, and account activity.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button>Send</Button>
                  <Button variant="secondary">Request</Button>
                  <Button variant="secondary">Add Money</Button>
                </div>
              </div>
              <div className="glass-panel bg-white/10 p-4">
                <p className="text-xs text-ocean-aqua/85">Primary Debit</p>
                <div className="mt-4 rounded-2xl bg-gradient-to-r from-ocean-secondary/90 via-ocean-primary/70 to-ocean-sand/60 p-5">
                  <p className="text-xs text-ocean-mint/75">Card Holder</p>
                  <p className="mt-1 text-sm font-semibold text-white">Aditya M</p>
                  <p className="mt-6 text-sm tracking-[0.35em] text-ocean-mint">**** **** **** 4207</p>
                  <div className="mt-6 flex items-end justify-between text-xs">
                    <span className="text-ocean-mint/70">VALID THRU 09/29</span>
                    <span className="text-lg font-bold text-white">VISA</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <Card
              title="Recent Transactions"
              right={
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => loadTransactions(Math.max(1, txPage - 1))}>Prev</Button>
                  <Button variant="secondary" onClick={() => loadTransactions(txPage + 1)}>Next</Button>
                </div>
              }
            >
              <div className="space-y-3">
                {transactions.length === 0 && <p className="text-sm text-ocean-aqua/75">No transactions found yet.</p>}
                {transactions.map((tx) => (
                  <article key={tx._id} className="flex items-center justify-between rounded-xl bg-ocean-dark/30 p-3 ring-1 ring-ocean-sand/15">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-ocean-sandLight">
                        <Activity size={16} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ocean-mint">Transfer #{tx._id.slice(-6)}</p>
                        <p className="text-xs text-ocean-aqua/65">{new Date(tx.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${Number(tx.amount) >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                        {Number(tx.amount) >= 0 ? "+" : "-"} INR {Math.abs(Number(tx.amount)).toLocaleString()}
                      </p>
                      <StatusPill status={tx.status} />
                    </div>
                  </article>
                ))}
              </div>
            </Card>

            <Card title="Quick Actions" subtitle="Transfer and account controls">
              <div className="space-y-3">
                <Button className="w-full justify-center" onClick={initiateTransfer}>Transfer</Button>
                <Button variant="secondary" className="w-full justify-center">Pay Bills</Button>
                <Button variant="secondary" className="w-full justify-center">Add Funds</Button>
              </div>
              <div className="mt-5 grid gap-2">
                <select className={inputClass} value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)}>
                  <option value="">From Account</option>
                  {accounts.map((a) => (
                    <option key={a._id} value={a._id}>{a.accountNumber}</option>
                  ))}
                </select>
                <select className={inputClass} value={toAccountId} onChange={(e) => setToAccountId(e.target.value)}>
                  <option value="">To Account</option>
                  {accounts.map((a) => (
                    <option key={a._id} value={a._id}>{a.accountNumber}</option>
                  ))}
                </select>
                <input className={inputClass} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
                <input className={inputClass} value={transferTxId} onChange={(e) => setTransferTxId(e.target.value)} placeholder="Transaction ID" />
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="secondary" onClick={confirmTransfer}>Confirm</Button>
                  <Button variant="secondary" onClick={loadAccounts}>Refresh</Button>
                </div>
              </div>
            </Card>
          </div>

          <Card title="Accounts">
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => openAccount("savings")}>Open Savings</Button>
              <Button variant="secondary" onClick={() => openAccount("current")}>Open Current</Button>
            </div>
            <div className="mt-4 rounded-xl bg-ocean-dark/40 px-4 py-3 text-sm text-ocean-aqua">
              {status}
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
