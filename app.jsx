const {useState, useEffect} = React;
const API = 'http://localhost:3001/api';

function App(){
  const [view, setView] = useState('home');
  const [token, setToken] = useState(localStorage.getItem('token')||'');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(()=>{
    if(token){
      // optionally verify
    }
  },[token]);

  return (
    <div>
      <header className="header">
        <div>Smart Neuro</div>
        <div>
          <button onClick={()=>setView('home')}>Home</button>
          <button onClick={()=>setView('waitlist')}>Waitlist</button>
          <button onClick={()=>setView('preorder')}>Pre-Order</button>
          <button onClick={()=>setView(token? 'dashboard':'login')}>{token? 'Dashboard':'Login'}</button>
        </div>
      </header>
      <main className="container">
        {view==='home' && <Home />}
        {view==='waitlist' && <Waitlist />}
        {view==='preorder' && <Preorder token={token} />}
        {view==='login' && <Login onLogin={(t,admin)=>{setToken(t); setIsAdmin(admin); localStorage.setItem('token',t); setView('dashboard');}} />}
        {view==='dashboard' && <Dashboard token={token} onLogout={()=>{setToken(''); localStorage.removeItem('token'); setView('home');}} />}
      </main>
      <footer className="footer">Built fast — local demo</footer>
    </div>
  )
}

function Home(){
  return (
    <div className="card">
      <h2>Smart Neuro Headband</h2>
      <p>AI-powered wearable — demo frontend connected to Flask backend.</p>
    </div>
  )
}

function Waitlist(){
  const [email,setEmail]=useState('');
  const [msg,setMsg]=useState('');
  async function join(e){
    e.preventDefault();
    const res = await fetch(`${API}/waitlist`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
    const d=await res.json();
    setMsg(d.message||d.error||JSON.stringify(d));
    setEmail('');
  }
  return (
    <div className="card">
      <h3>Join Waitlist</h3>
      <form onSubmit={join} className="form-row">
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <button>Join</button>
      </form>
      <div style={{marginTop:'.5rem'}}>{msg}</div>
    </div>
  )
}

function Preorder({token}){
  const [email,setEmail]=useState('');
  const [amount,setAmount]=useState(4999);
  const [msg,setMsg]=useState('');
  async function submit(e){
    e.preventDefault();
    const res = await fetch(`${API}/orders`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,amount})});
    const d=await res.json();
    setMsg(d.message||d.error||JSON.stringify(d));
    setEmail('');
  }
  return (
    <div className="card">
      <h3>Pre-Order</h3>
      <form onSubmit={submit} className="form-row">
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input type="number" value={amount} onChange={e=>setAmount(Number(e.target.value))} />
        <button>Buy</button>
      </form>
      <div style={{marginTop:'.5rem'}}>{msg}</div>
    </div>
  )
}

function Login({onLogin}){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [msg,setMsg]=useState('');
  async function submit(e){
    e.preventDefault();
    try{
      const res = await fetch(`${API}/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
      const d=await res.json();
      if(res.ok){
        onLogin(d.token,d.is_admin);
      } else {
        setMsg(d.error||'Login failed');
      }
    }catch(err){setMsg('Network error')}
  }
  return (
    <div className="card">
      <h3>Login</h3>
      <form onSubmit={submit} className="form-row">
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button>Login</button>
      </form>
      <div style={{marginTop:'.5rem'}}>{msg}</div>
    </div>
  )
}

function Dashboard({token,onLogout}){
  const [waitlist,setWaitlist]=useState([]);
  const [orders,setOrders]=useState([]);
  const [msg,setMsg]=useState('');

  async function load(){
    try{
      const res1 = await fetch(`${API}/admin/waitlist`,{headers:{'Authorization':'Bearer '+token}});
      if(res1.ok){
        const d1=await res1.json();
        setWaitlist(d1.waitlist||[]);
      } else {
        setMsg('Admin data requires login');
      }
      const res2 = await fetch(`${API}/admin/orders`,{headers:{'Authorization':'Bearer '+token}});
      if(res2.ok){
        const d2=await res2.json();
        setOrders(d2.orders||[]);
      }
    }catch(err){setMsg('Error loading')}
  }

  useEffect(()=>{ if(token) load(); },[token]);

  return (
    <div className="dashboard">
      <div className="side card">
        <h4>Admin</h4>
        <button onClick={load}>Refresh</button>
        <button onClick={onLogout}>Logout</button>
        <div style={{marginTop:'.5rem',color:'#64748b'}}>{msg}</div>
      </div>
      <div className="main">
        <div className="card">
          <h4>Waitlist</h4>
          <table className="table">
            <thead><tr><th>Email</th><th>Name</th><th>Joined</th></tr></thead>
            <tbody>{waitlist.map(w=>(<tr key={w.email}><td>{w.email}</td><td>{w.name||'-'}</td><td>{new Date(w.created_at).toLocaleString()}</td></tr>))}</tbody>
          </table>
        </div>
        <div className="card" style={{marginTop:'1rem'}}>
          <h4>Orders</h4>
          <table className="table">
            <thead><tr><th>ID</th><th>Email</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>{orders.map(o=>(<tr key={o.id}><td>{o.id}</td><td>{o.email}</td><td>{o.amount}</td><td>{o.status}</td></tr>))}</tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
