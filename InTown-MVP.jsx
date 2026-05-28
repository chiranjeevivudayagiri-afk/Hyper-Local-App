import { useState } from "react";

/* ─────────────────────────────────────────────
   INTOWN — Hyperlocal Commerce Platform
   Roles: Super Admin · Admin · Seller · Consumer · Delivery Partner
   Model: Subscription-based (zero commission)
   Inspired by: Namma Yatri + ONDC Beckn Protocol
───────────────────────────────────────────── */

// ── DESIGN SYSTEM ─────────────────────────────
const T = {
  primary:   "#0B4F6C",   // Deep teal
  accent:    "#F26419",   // Saffron orange
  accentAlt: "#F7B731",   // Gold
  jade:      "#0D7A55",   // Green
  danger:    "#C0392B",   // Red
  ink:       "#0D1B2A",   // Near black
  inkMid:    "#2D4059",   // Mid ink
  muted:     "#7A8FA6",   // Muted blue-grey
  surface:   "#F0F5FA",   // Light blue-grey
  card:      "#FFFFFF",   // White
  border:    "#D8E4EE",   // Light border
  gradA:     "#0B4F6C",
  gradB:     "#0D7A55",
};

const roles = {
  superadmin: { label: "Super Admin",       icon: "👑", color: "#7B2FBE", bg: "#F3E8FF" },
  admin:      { label: "Administrator",      icon: "🛡", color: T.primary, bg: "#E0F0FF" },
  seller:     { label: "Seller / Vendor",    icon: "🏪", color: T.jade,   bg: "#E0F5EE" },
  consumer:   { label: "Consumer",           icon: "🧑", color: T.accent, bg: "#FFF0E8" },
  delivery:   { label: "Delivery Partner",   icon: "🛵", color: "#B5470B", bg: "#FFF3E0" },
};

// ── MOCK DATA ─────────────────────────────────
const PLANS = [
  { id:"daily",   label:"Daily",   price:29,  duration:"1 day",    popular:false },
  { id:"monthly", label:"Monthly", price:499, duration:"30 days",  popular:true  },
  { id:"yearly",  label:"Yearly",  price:3999,duration:"365 days", popular:false },
];

const SELLERS_DB = [
  { id:1, name:"Annapurna Kitchen",    category:"food",  status:"active",  plan:"monthly", rating:4.8, orders:342, city:"Srikalahasti", joined:"Jan 2026" },
  { id:2, name:"Hotel Kalavathi",      category:"hotel", status:"active",  plan:"yearly",  rating:4.5, orders:128, city:"Srikalahasti", joined:"Feb 2026" },
  { id:3, name:"Lakshmi Mess",         category:"food",  status:"pending", plan:"monthly", rating:0,   orders:0,   city:"Srikalahasti", joined:"May 2026" },
  { id:4, name:"Coastal Homestay",     category:"stay",  status:"active",  plan:"monthly", rating:4.7, orders:67,  city:"Tirupati",     joined:"Mar 2026" },
  { id:5, name:"Sri Venkateswara Inn", category:"hotel", status:"inactive",plan:"daily",   rating:3.9, orders:21,  city:"Tirupati",     joined:"Apr 2026" },
];

const FOOD_ITEMS = [
  { id:1, name:"Banana Leaf Meals",  nameTE:"అరటాకు భోజనం", price:120, cat:"Meals",   veg:true,  rating:4.9, eta:"12 min", seller:"Annapurna Kitchen",   emoji:"🍱" },
  { id:2, name:"Pesarattu",          nameTE:"పెసరట్టు",      price:45,  cat:"Tiffin",  veg:true,  rating:4.7, eta:"8 min",  seller:"Annapurna Kitchen",   emoji:"🥞" },
  { id:3, name:"Chicken Biryani",    nameTE:"చికెన్ బిర్యానీ",price:220, cat:"Biryani", veg:false, rating:4.8, eta:"20 min", seller:"Lakshmi Mess",        emoji:"🍛" },
  { id:4, name:"Masala Chai",        nameTE:"మసాలా చాయ్",   price:20,  cat:"Drinks",  veg:true,  rating:4.6, eta:"5 min",  seller:"Annapurna Kitchen",   emoji:"☕" },
  { id:5, name:"Idli Sambar",        nameTE:"ఇడ్లీ సాంబార్", price:50,  cat:"Tiffin",  veg:true,  rating:4.5, eta:"10 min", seller:"Lakshmi Mess",        emoji:"🫕" },
];

const HOTELS = [
  { id:1, name:"Hotel Kalavathi",     price:1200, type:"Hotel",    rating:4.5, amenities:["AC","WiFi","Breakfast"], emoji:"🏨", available:8,  city:"Srikalahasti" },
  { id:2, name:"Coastal Homestay",    price:800,  type:"Homestay", rating:4.7, amenities:["WiFi","Kitchen"],        emoji:"🏡", available:3,  city:"Tirupati" },
  { id:3, name:"Temple View Resort",  price:2500, type:"Resort",   rating:4.6, amenities:["AC","Pool","Spa","WiFi"],emoji:"🏖", available:5,  city:"Srikalahasti" },
  { id:4, name:"Pilgrim Lodge",       price:400,  type:"Lodge",    rating:4.2, amenities:["Fan","Common Bath"],     emoji:"🛏", available:12, city:"Srikalahasti" },
];

const DELIVERY_ORDERS = [
  { id:"ORD-001", item:"Banana Leaf Meals x2", from:"Annapurna Kitchen", to:"Temple Street #12", dist:"0.8 km", earnings:35, status:"new",       time:"2 min ago" },
  { id:"ORD-002", item:"Chicken Biryani x1",   from:"Lakshmi Mess",      to:"Car Street #5",     dist:"1.2 km", earnings:42, status:"new",       time:"5 min ago" },
  { id:"ORD-003", item:"Masala Chai x4",        from:"Annapurna Kitchen", to:"Bus Stand Road #8", dist:"0.5 km", earnings:28, status:"completed", time:"1 hr ago"  },
];

// ── UTILITIES ─────────────────────────────────
const fmt = (n) => `₹${n.toLocaleString("en-IN")}`;
const useToast = () => {
  const [toast, setToast] = useState(null);
  const show = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };
  return [toast, show];
};

// ── SHARED COMPONENTS ─────────────────────────
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div style={{
      position:"fixed", top:16, left:"50%", transform:"translateX(-50%)",
      background: toast.type==="error" ? T.danger : T.jade,
      color:"#fff", padding:"10px 20px", borderRadius:24,
      fontSize:13, fontWeight:600, zIndex:9999,
      boxShadow:"0 4px 20px rgba(0,0,0,0.25)",
      animation:"slideDown 0.3s ease",
    }}>{toast.msg}</div>
  );
}

function Badge({ label, color, bg }) {
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", gap:4,
      background: bg || T.surface, color: color || T.muted,
      fontSize:11, fontWeight:700, padding:"3px 10px",
      borderRadius:20, letterSpacing:0.3,
    }}>{label}</span>
  );
}

function Btn({ children, onClick, variant="primary", size="md", full=false, disabled=false }) {
  const styles = {
    primary: { background:`linear-gradient(135deg,${T.accent},#D45F10)`, color:"#fff", border:"none" },
    secondary: { background:T.surface, color:T.primary, border:`1.5px solid ${T.border}` },
    ghost:   { background:"transparent", color:T.primary, border:`1.5px solid ${T.primary}` },
    danger:  { background:T.danger, color:"#fff", border:"none" },
    jade:    { background:T.jade, color:"#fff", border:"none" },
    gold:    { background:T.accentAlt, color:T.ink, border:"none" },
    dark:    { background:T.ink, color:"#fff", border:"none" },
  };
  const sizes = {
    sm: { padding:"6px 14px", fontSize:12, borderRadius:10 },
    md: { padding:"10px 20px", fontSize:14, borderRadius:12 },
    lg: { padding:"14px 24px", fontSize:15, borderRadius:14 },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...styles[variant], ...sizes[size],
      fontFamily:"inherit", fontWeight:700, cursor:disabled?"not-allowed":"pointer",
      width: full?"100%":"auto",
      opacity: disabled ? 0.5 : 1,
      transition:"all 0.18s ease",
      letterSpacing:0.2,
    }}>{children}</button>
  );
}

function Card({ children, style={}, onClick }) {
  return (
    <div onClick={onClick} style={{
      background:T.card, borderRadius:16,
      border:`1px solid ${T.border}`,
      boxShadow:"0 2px 12px rgba(11,79,108,0.06)",
      overflow:"hidden", cursor: onClick?"pointer":"default",
      transition:"transform 0.2s, box-shadow 0.2s",
      ...style,
    }}
    onMouseEnter={e => { if(onClick){ e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(11,79,108,0.12)"; }}}
    onMouseLeave={e => { if(onClick){ e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow="0 2px 12px rgba(11,79,108,0.06)"; }}}
    >{children}</div>
  );
}

function Input({ label, value, onChange, type="text", placeholder="" }) {
  return (
    <div style={{ marginBottom:14 }}>
      {label && <div style={{ fontSize:12, fontWeight:600, color:T.inkMid, marginBottom:5 }}>{label}</div>}
      <input
        type={type} value={value} onChange={e=>onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width:"100%", padding:"10px 14px", border:`1.5px solid ${T.border}`,
          borderRadius:10, fontFamily:"inherit", fontSize:14, color:T.ink,
          background:T.surface, outline:"none", boxSizing:"border-box",
          transition:"border 0.2s",
        }}
        onFocus={e => e.target.style.borderColor = T.primary}
        onBlur={e => e.target.style.borderColor = T.border}
      />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom:14 }}>
      {label && <div style={{ fontSize:12, fontWeight:600, color:T.inkMid, marginBottom:5 }}>{label}</div>}
      <select value={value} onChange={e=>onChange(e.target.value)} style={{
        width:"100%", padding:"10px 14px", border:`1.5px solid ${T.border}`,
        borderRadius:10, fontFamily:"inherit", fontSize:14, color:T.ink,
        background:T.surface, outline:"none", boxSizing:"border-box",
      }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <Card style={{ padding:"16px 14px", flex:1, minWidth:100 }}>
      <div style={{ fontSize:22, marginBottom:6 }}>{icon}</div>
      <div style={{ fontSize:22, fontWeight:800, color: color||T.primary, lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:12, fontWeight:600, color:T.ink, marginTop:4 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{sub}</div>}
    </Card>
  );
}

function SectionTitle({ title, sub, action }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:12 }}>
      <div>
        <div style={{ fontSize:17, fontWeight:800, color:T.ink }}>{title}</div>
        {sub && <div style={{ fontSize:12, color:T.muted, marginTop:2 }}>{sub}</div>}
      </div>
      {action}
    </div>
  );
}

function StatusDot({ status }) {
  const colors = { active:T.jade, inactive:T.muted, pending:T.accentAlt, completed:T.jade, new:T.accent };
  return <span style={{ display:"inline-block", width:8, height:8, borderRadius:"50%", background:colors[status]||T.muted, marginRight:5 }}/>;
}

function BottomNav({ tabs, active, setActive }) {
  return (
    <div style={{
      position:"sticky", bottom:0, left:0, right:0,
      background:T.card, borderTop:`1px solid ${T.border}`,
      display:"flex", justifyContent:"space-around", padding:"8px 0 10px",
      boxShadow:"0 -4px 16px rgba(11,79,108,0.08)", zIndex:80,
    }}>
      {tabs.map(tab => (
        <button key={tab.id} onClick={()=>setActive(tab.id)} style={{
          background:"none", border:"none", cursor:"pointer",
          display:"flex", flexDirection:"column", alignItems:"center", gap:3,
          padding:"4px 10px",
        }}>
          <div style={{ fontSize:20, filter: active===tab.id?"none":"grayscale(1) opacity(0.45)" }}>{tab.icon}</div>
          <div style={{ fontSize:10, fontWeight:700, color: active===tab.id?T.primary:T.muted }}>{tab.label}</div>
          {active===tab.id && <div style={{ width:4, height:4, borderRadius:"50%", background:T.primary }}/>}
        </button>
      ))}
    </div>
  );
}

function RoleHeader({ role, name, onLogout }) {
  const r = roles[role];
  return (
    <div style={{
      background:`linear-gradient(135deg,${T.gradA},${T.gradB})`,
      padding:"16px 18px 14px",
      position:"sticky", top:0, zIndex:100,
    }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{
            width:40, height:40, borderRadius:14,
            background:"rgba(255,255,255,0.18)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:20,
          }}>{r.icon}</div>
          <div>
            <div style={{ fontSize:18, fontWeight:900, color:"#fff", fontFamily:"'Playfair Display',Georgia,serif", letterSpacing:-0.3 }}>
              InTown
            </div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.7)", fontWeight:600, letterSpacing:1 }}>{r.label.toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:12, color:"rgba(255,255,255,0.8)", fontWeight:500 }}>{name}</div>
          <button onClick={onLogout} style={{
            background:"rgba(255,255,255,0.15)", border:"none",
            borderRadius:8, padding:"5px 10px", color:"#fff",
            fontSize:12, fontWeight:600, cursor:"pointer",
          }}>Exit</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  ROLE PORTALS
// ─────────────────────────────────────────────

// ── 1. SUPER ADMIN PORTAL ─────────────────────
function SuperAdminPortal({ onLogout }) {
  const [tab, setTab] = useState("dashboard");
  const [plans, setPlans] = useState(PLANS);
  const [editPlan, setEditPlan] = useState(null);
  const [toast, showToast] = useToast();
  const [editPrice, setEditPrice] = useState("");

  const tabs = [
    { id:"dashboard", icon:"📊", label:"Dashboard" },
    { id:"subscriptions", icon:"💳", label:"Plans" },
    { id:"financials", icon:"💰", label:"Financials" },
    { id:"settings", icon:"⚙", label:"Settings" },
  ];

  const metrics = [
    { icon:"🏪", label:"Active Sellers", value:"237", sub:"+12 this week", color:T.jade },
    { icon:"🛵", label:"Delivery Partners", value:"48", sub:"+3 this week", color:T.accent },
    { icon:"🧑", label:"Consumers", value:"3,821", sub:"+156 this week", color:T.primary },
    { icon:"💰", label:"Monthly Revenue", value:"₹1.2L", sub:"From subscriptions", color:"#7B2FBE" },
  ];

  const revenueBreakdown = [
    { stream:"Seller Subscriptions", amount:82500, pct:67 },
    { stream:"Delivery Partner Subs", amount:24000, pct:20 },
    { stream:"Featured Listings", amount:9600, pct:8 },
    { stream:"SaaS Tools Add-on", amount:6100, pct:5 },
  ];

  const platformConfig = [
    { key:"ONDC Buyer App Fee", value:"2% of GMV", editable:false },
    { key:"Minimum Order Value", value:"₹50", editable:true },
    { key:"Max Delivery Radius", value:"5 km", editable:true },
    { key:"Festival Surge Cap", value:"3×", editable:true },
    { key:"Refund SLA", value:"48 hours", editable:true },
  ];

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:T.surface }}>
      <Toast toast={toast}/>
      <RoleHeader role="superadmin" name="Ravi (Owner)" onLogout={onLogout}/>
      <div style={{ flex:1, overflowY:"auto", padding:16, paddingBottom:80 }}>

        {tab==="dashboard" && (
          <>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              {metrics.map(m => <StatCard key={m.label} {...m}/>)}
            </div>

            <SectionTitle title="Platform Health" sub="Real-time ONDC network status"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {[
                { label:"ONDC API", status:"✅ Operational", color:T.jade },
                { label:"Payment Gateway", status:"✅ Razorpay Live", color:T.jade },
                { label:"SMS Gateway", status:"✅ Active", color:T.jade },
                { label:"App Version", status:"v1.0.2 (latest)", color:T.primary },
                { label:"Active Sessions", status:"1,243 users now", color:T.accent },
              ].map(item => (
                <div key={item.label} style={{
                  display:"flex", justifyContent:"space-between",
                  padding:"8px 0", borderBottom:`1px solid ${T.border}`,
                }}>
                  <span style={{ fontSize:13, color:T.inkMid, fontWeight:500 }}>{item.label}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:item.color }}>{item.status}</span>
                </div>
              ))}
            </Card>

            <SectionTitle title="Subscription Revenue" sub="This month by stream"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {revenueBreakdown.map(r => (
                <div key={r.stream} style={{ marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:T.ink }}>{r.stream}</span>
                    <span style={{ fontSize:13, fontWeight:800, color:T.primary }}>{fmt(r.amount)}</span>
                  </div>
                  <div style={{ height:6, background:T.border, borderRadius:6 }}>
                    <div style={{ height:"100%", width:`${r.pct}%`, background:`linear-gradient(90deg,${T.primary},${T.jade})`, borderRadius:6 }}/>
                  </div>
                  <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{r.pct}% of total</div>
                </div>
              ))}
            </Card>

            <SectionTitle title="Pending Actions"/>
            <Card style={{ padding:16, marginBottom:8 }}>
              {[
                { action:"3 new seller applications awaiting approval", urgency:"high" },
                { action:"2 delivery partner verifications pending", urgency:"medium" },
                { action:"5 seller subscriptions expiring in 3 days", urgency:"low" },
              ].map((a,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:i<2?`1px solid ${T.border}`:"none" }}>
                  <div style={{ width:8, height:8, borderRadius:"50%", background: a.urgency==="high"?T.danger:a.urgency==="medium"?T.accentAlt:T.jade, flexShrink:0 }}/>
                  <div style={{ fontSize:13, color:T.inkMid }}>{a.action}</div>
                </div>
              ))}
            </Card>
          </>
        )}

        {tab==="subscriptions" && (
          <>
            <SectionTitle title="Subscription Plans" sub="Set prices for all seller & partner tiers"/>

            {/* Seller Plans */}
            <div style={{ fontSize:13, fontWeight:700, color:T.primary, marginBottom:8 }}>Seller Plans</div>
            {plans.map(plan => (
              <Card key={plan.id} style={{ padding:16, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ fontWeight:800, fontSize:15, color:T.ink }}>{plan.label}</span>
                      {plan.popular && <Badge label="POPULAR" color="#fff" bg={T.accent}/>}
                    </div>
                    <div style={{ fontSize:13, color:T.muted, marginTop:2 }}>{plan.duration}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    {editPlan===plan.id ? (
                      <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                        <input value={editPrice} onChange={e=>setEditPrice(e.target.value)}
                          style={{ width:80, padding:"6px 8px", border:`1.5px solid ${T.primary}`, borderRadius:8, fontSize:14, fontWeight:700, textAlign:"center" }}
                        />
                        <Btn size="sm" variant="jade" onClick={()=>{
                          setPlans(plans.map(p => p.id===plan.id ? {...p, price:Number(editPrice)} : p));
                          setEditPlan(null);
                          showToast("Plan updated ✓");
                        }}>Save</Btn>
                        <Btn size="sm" variant="secondary" onClick={()=>setEditPlan(null)}>Cancel</Btn>
                      </div>
                    ) : (
                      <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                        <span style={{ fontSize:20, fontWeight:900, color:T.primary }}>₹{plan.price}</span>
                        <Btn size="sm" variant="ghost" onClick={()=>{ setEditPlan(plan.id); setEditPrice(String(plan.price)); }}>Edit</Btn>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}

            {/* Delivery Partner Plans */}
            <div style={{ fontSize:13, fontWeight:700, color:T.primary, marginBottom:8, marginTop:16 }}>Delivery Partner Plans</div>
            {[
              { label:"Daily", price:25, duration:"1 day" },
              { label:"Monthly", price:349, duration:"30 days" },
            ].map(p => (
              <Card key={p.label} style={{ padding:16, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <span style={{ fontWeight:800, fontSize:15, color:T.ink }}>{p.label}</span>
                    <div style={{ fontSize:12, color:T.muted }}>{p.duration}</div>
                  </div>
                  <span style={{ fontSize:20, fontWeight:900, color:T.jade }}>₹{p.price}</span>
                </div>
              </Card>
            ))}

            <div style={{ background:"#EFF8F4", border:`1px solid ${T.jade}44`, borderRadius:12, padding:14, marginTop:12 }}>
              <div style={{ fontSize:12, fontWeight:700, color:T.jade, marginBottom:4 }}>💡 ONDC Principle</div>
              <div style={{ fontSize:12, color:T.inkMid, lineHeight:1.6 }}>
                Sellers pay a flat subscription fee and keep 100% of every order value. No per-order commission — ever. This is the Namma Yatri model applied to commerce.
              </div>
            </div>
          </>
        )}

        {tab==="financials" && (
          <>
            <SectionTitle title="Financial Overview" sub="May 2026"/>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              <StatCard icon="💰" label="Revenue" value="₹1.22L" sub="This month" color={T.jade}/>
              <StatCard icon="📈" label="Growth" value="+28%" sub="vs last month" color={T.primary}/>
              <StatCard icon="🏪" label="Subscriptions" value="237" sub="Active sellers" color={T.accent}/>
              <StatCard icon="⚡" label="GMV" value="₹18.4L" sub="This month" color="#7B2FBE"/>
            </div>

            <SectionTitle title="Monthly Trend"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {["Jan","Feb","Mar","Apr","May"].map((m,i) => {
                const vals = [42000, 58000, 74000, 96000, 122000];
                const pct = (vals[i]/122000)*100;
                return (
                  <div key={m} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                    <div style={{ width:30, fontSize:12, color:T.muted, fontWeight:600 }}>{m}</div>
                    <div style={{ flex:1, height:20, background:T.border, borderRadius:6 }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg,${T.primary},${T.jade})`, borderRadius:6, display:"flex", alignItems:"center", paddingLeft:8 }}>
                        <span style={{ fontSize:10, color:"#fff", fontWeight:700, whiteSpace:"nowrap" }}>₹{(vals[i]/1000).toFixed(0)}K</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card>

            <SectionTitle title="Upcoming Renewals" sub="Next 7 days"/>
            <Card style={{ padding:16 }}>
              {[
                { name:"Annapurna Kitchen", plan:"Monthly", due:"Tomorrow", amount:499 },
                { name:"Hotel Kalavathi", plan:"Yearly", due:"In 3 days", amount:3999 },
                { name:"Coastal Homestay", plan:"Monthly", due:"In 6 days", amount:499 },
              ].map((r,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<2?`1px solid ${T.border}`:"none" }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{r.name}</div>
                    <div style={{ fontSize:11, color:T.muted }}>{r.plan} · {r.due}</div>
                  </div>
                  <div style={{ fontSize:14, fontWeight:800, color:T.accent }}>₹{r.amount}</div>
                </div>
              ))}
            </Card>
          </>
        )}

        {tab==="settings" && (
          <>
            <SectionTitle title="Platform Settings"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {platformConfig.map((c,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<platformConfig.length-1?`1px solid ${T.border}`:"none" }}>
                  <span style={{ fontSize:13, color:T.inkMid, fontWeight:500 }}>{c.key}</span>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <span style={{ fontSize:13, fontWeight:700, color:T.primary }}>{c.value}</span>
                    {c.editable && <span style={{ fontSize:11, color:T.accent, cursor:"pointer", fontWeight:600 }}>Edit</span>}
                  </div>
                </div>
              ))}
            </Card>

            <SectionTitle title="Feature Toggles"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {[
                { label:"Festival Mode", desc:"Enable surge pricing", enabled:false },
                { label:"New Seller Registrations", desc:"Allow new signups", enabled:true },
                { label:"Delivery Partner Apps", desc:"Accept new partners", enabled:true },
                { label:"ONDC Discovery", desc:"Visible on all buyer apps", enabled:true },
                { label:"Maintenance Mode", desc:"Take platform offline", enabled:false },
              ].map((f,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<4?`1px solid ${T.border}`:"none" }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{f.label}</div>
                    <div style={{ fontSize:11, color:T.muted }}>{f.desc}</div>
                  </div>
                  <Toggle enabled={f.enabled}/>
                </div>
              ))}
            </Card>

            <SectionTitle title="Admin Accounts"/>
            <Card style={{ padding:16 }}>
              {[
                { name:"Suresh Kumar", role:"Admin", city:"Srikalahasti", status:"active" },
                { name:"Priya Devi", role:"Admin", city:"Tirupati", status:"active" },
              ].map((a,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<1?`1px solid ${T.border}`:"none" }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{a.name}</div>
                    <div style={{ fontSize:11, color:T.muted }}>{a.city} · {a.role}</div>
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <StatusDot status={a.status}/><span style={{ fontSize:12, color:T.jade, fontWeight:600 }}>Active</span>
                  </div>
                </div>
              ))}
              <div style={{ marginTop:12 }}>
                <Btn variant="ghost" size="sm" full>+ Add Administrator</Btn>
              </div>
            </Card>
          </>
        )}
      </div>
      <BottomNav tabs={tabs} active={tab} setActive={setTab}/>
    </div>
  );
}

function Toggle({ enabled: initEnabled }) {
  const [on, setOn] = useState(initEnabled);
  return (
    <div onClick={()=>setOn(!on)} style={{
      width:42, height:24, borderRadius:12, background: on?T.jade:T.border,
      position:"relative", cursor:"pointer", transition:"background 0.2s",
    }}>
      <div style={{
        position:"absolute", top:3, left: on?20:3,
        width:18, height:18, borderRadius:"50%", background:"#fff",
        transition:"left 0.2s", boxShadow:"0 1px 4px rgba(0,0,0,0.2)",
      }}/>
    </div>
  );
}

// ── 2. ADMIN PORTAL ───────────────────────────
function AdminPortal({ onLogout }) {
  const [tab, setTab] = useState("sellers");
  const [sellers, setSellers] = useState(SELLERS_DB);
  const [toast, showToast] = useToast();
  const [filter, setFilter] = useState("all");

  const tabs = [
    { id:"sellers",   icon:"🏪", label:"Sellers" },
    { id:"delivery",  icon:"🛵", label:"Partners" },
    { id:"orders",    icon:"📦", label:"Orders" },
    { id:"reports",   icon:"📊", label:"Reports" },
  ];

  const updateSeller = (id, status) => {
    setSellers(sellers.map(s => s.id===id ? {...s, status} : s));
    showToast(status==="active" ? "Seller activated ✓" : "Seller deactivated");
  };

  const filtered = filter==="all" ? sellers : sellers.filter(s=>s.status===filter);

  const partners = [
    { id:1, name:"Rajesh Naidu",  vehicle:"Motorcycle", zone:"Temple Zone",   status:"active",  trips:342, rating:4.8, plan:"monthly" },
    { id:2, name:"Sunil Kumar",   vehicle:"Bicycle",    zone:"Market Zone",   status:"active",  trips:187, rating:4.6, plan:"daily" },
    { id:3, name:"Ramesh Goud",   vehicle:"Motorcycle", zone:"All Zones",     status:"pending", trips:0,   rating:0,   plan:"—" },
    { id:4, name:"Venu Gopal",    vehicle:"Scooter",    zone:"Highway Zone",  status:"inactive",trips:94,  rating:4.2, plan:"monthly" },
  ];

  const [partnerFilter, setPartnerFilter] = useState("all");
  const [partnerList, setPartnerList] = useState(partners);

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:T.surface }}>
      <Toast toast={toast}/>
      <RoleHeader role="admin" name="Suresh (Admin)" onLogout={onLogout}/>
      <div style={{ flex:1, overflowY:"auto", padding:16, paddingBottom:80 }}>

        {tab==="sellers" && (
          <>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
              <StatCard icon="✅" label="Active" value={sellers.filter(s=>s.status==="active").length} color={T.jade}/>
              <StatCard icon="⏳" label="Pending" value={sellers.filter(s=>s.status==="pending").length} color={T.accentAlt}/>
              <StatCard icon="⛔" label="Inactive" value={sellers.filter(s=>s.status==="inactive").length} color={T.muted}/>
            </div>

            {/* Filter Tabs */}
            <div style={{ display:"flex", gap:8, marginBottom:14, overflowX:"auto" }}>
              {["all","active","pending","inactive"].map(f => (
                <button key={f} onClick={()=>setFilter(f)} style={{
                  padding:"6px 14px", borderRadius:20, border:"none",
                  background: filter===f ? T.primary : T.card,
                  color: filter===f ? "#fff" : T.muted,
                  fontSize:12, fontWeight:700, cursor:"pointer",
                  border: filter===f ? "none" : `1px solid ${T.border}`,
                  whiteSpace:"nowrap",
                }}>{f.charAt(0).toUpperCase()+f.slice(1)}</button>
              ))}
            </div>

            {filtered.map(s => (
              <Card key={s.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                      <span style={{ fontSize:14, fontWeight:800, color:T.ink }}>{s.name}</span>
                      <Badge label={s.category.toUpperCase()} color={s.category==="food"?T.accent:T.primary} bg={s.category==="food"?"#FFF0E8":"#E0F0FF"}/>
                    </div>
                    <div style={{ fontSize:12, color:T.muted, marginBottom:8 }}>{s.city} · Joined {s.joined} · Plan: {s.plan}</div>
                    <div style={{ display:"flex", gap:12 }}>
                      {s.rating > 0 && <span style={{ fontSize:12, color:T.accentAlt }}>★ {s.rating}</span>}
                      {s.orders > 0 && <span style={{ fontSize:12, color:T.muted }}>{s.orders} orders</span>}
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6, alignItems:"flex-end" }}>
                    <StatusDot status={s.status}/><span style={{ fontSize:12, fontWeight:700, color: s.status==="active"?T.jade:s.status==="pending"?T.accentAlt:T.muted }}>{s.status}</span>
                  </div>
                </div>
                <div style={{ display:"flex", gap:8, marginTop:12 }}>
                  {s.status==="pending" && (
                    <>
                      <Btn size="sm" variant="jade" onClick={()=>updateSeller(s.id,"active")}>✓ Approve</Btn>
                      <Btn size="sm" variant="danger" onClick={()=>updateSeller(s.id,"inactive")}>✗ Reject</Btn>
                    </>
                  )}
                  {s.status==="active" && (
                    <Btn size="sm" variant="secondary" onClick={()=>updateSeller(s.id,"inactive")}>Deactivate</Btn>
                  )}
                  {s.status==="inactive" && (
                    <Btn size="sm" variant="jade" onClick={()=>updateSeller(s.id,"active")}>Reactivate</Btn>
                  )}
                  <Btn size="sm" variant="ghost">View Profile</Btn>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab==="delivery" && (
          <>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
              <StatCard icon="🟢" label="Active" value={partnerList.filter(p=>p.status==="active").length} color={T.jade}/>
              <StatCard icon="⏳" label="Pending" value={partnerList.filter(p=>p.status==="pending").length} color={T.accentAlt}/>
              <StatCard icon="⛔" label="Inactive" value={partnerList.filter(p=>p.status==="inactive").length} color={T.muted}/>
            </div>

            {partnerList.map(p => (
              <Card key={p.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
                  <div>
                    <div style={{ fontSize:14, fontWeight:800, color:T.ink, marginBottom:3 }}>{p.name}</div>
                    <div style={{ fontSize:12, color:T.muted }}>{p.vehicle} · {p.zone}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <StatusDot status={p.status}/>
                    <span style={{ fontSize:12, fontWeight:700, color: p.status==="active"?T.jade:p.status==="pending"?T.accentAlt:T.muted }}>{p.status}</span>
                  </div>
                </div>
                <div style={{ display:"flex", gap:12, marginBottom:10 }}>
                  {p.trips>0 && <span style={{ fontSize:12, color:T.muted }}>{p.trips} trips</span>}
                  {p.rating>0 && <span style={{ fontSize:12, color:T.accentAlt }}>★ {p.rating}</span>}
                  <span style={{ fontSize:12, color:T.muted }}>Plan: {p.plan}</span>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  {p.status==="pending" && <>
                    <Btn size="sm" variant="jade" onClick={()=>{ setPartnerList(partnerList.map(x=>x.id===p.id?{...x,status:"active"}:x)); showToast("Partner activated ✓"); }}>✓ Approve</Btn>
                    <Btn size="sm" variant="danger" onClick={()=>{ setPartnerList(partnerList.map(x=>x.id===p.id?{...x,status:"inactive"}:x)); showToast("Partner rejected"); }}>✗ Reject</Btn>
                  </>}
                  {p.status==="active" && <Btn size="sm" variant="secondary" onClick={()=>{ setPartnerList(partnerList.map(x=>x.id===p.id?{...x,status:"inactive"}:x)); showToast("Partner deactivated"); }}>Deactivate</Btn>}
                  {p.status==="inactive" && <Btn size="sm" variant="jade" onClick={()=>{ setPartnerList(partnerList.map(x=>x.id===p.id?{...x,status:"active"}:x)); showToast("Partner reactivated ✓"); }}>Reactivate</Btn>}
                  <Btn size="sm" variant="ghost">Documents</Btn>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab==="orders" && (
          <>
            <SectionTitle title="Live Order Dashboard" sub="Real-time order flow"/>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
              <StatCard icon="🔥" label="Active" value="23" color={T.accent}/>
              <StatCard icon="✅" label="Today" value="187" color={T.jade}/>
              <StatCard icon="❌" label="Cancelled" value="4" color={T.danger}/>
            </div>

            {[
              { id:"ORD-284", items:"Banana Leaf x2", seller:"Annapurna Kitchen", buyer:"Gopal Rao", status:"preparing", partner:"Rajesh", time:"8 min ago", amount:240 },
              { id:"ORD-283", items:"Chicken Biryani x1", seller:"Lakshmi Mess", buyer:"Sunita Devi", status:"out-for-delivery", partner:"Sunil", time:"22 min ago", amount:220 },
              { id:"ORD-282", items:"Room · 2 nights", seller:"Hotel Kalavathi", buyer:"Rami Reddy", status:"confirmed", partner:"—", time:"1 hr ago", amount:2400 },
            ].map(o => (
              <Card key={o.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontFamily:"monospace", fontSize:12, color:T.muted }}>#{o.id}</span>
                  <Badge label={o.status.toUpperCase().replace("-"," ")} color={o.status==="preparing"?T.accent:o.status==="out-for-delivery"?T.primary:T.jade} bg={o.status==="preparing"?"#FFF0E8":o.status==="out-for-delivery"?"#E0F0FF":"#E0F5EE"}/>
                </div>
                <div style={{ fontSize:14, fontWeight:700, color:T.ink, marginBottom:4 }}>{o.items}</div>
                <div style={{ fontSize:12, color:T.muted, marginBottom:8 }}>
                  {o.seller} → {o.buyer} · Partner: {o.partner}
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:12, color:T.muted }}>{o.time}</span>
                  <span style={{ fontSize:15, fontWeight:800, color:T.primary }}>₹{o.amount}</span>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab==="reports" && (
          <>
            <SectionTitle title="Platform Reports" sub="May 2026"/>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              <StatCard icon="📦" label="Total Orders" value="4,821" sub="This month" color={T.primary}/>
              <StatCard icon="💰" label="Seller GMV" value="₹18.4L" sub="This month" color={T.jade}/>
              <StatCard icon="⭐" label="Avg Rating" value="4.6" sub="Platform wide" color={T.accentAlt}/>
              <StatCard icon="⚡" label="Avg Delivery" value="11 min" sub="Per order" color={T.accent}/>
            </div>

            <SectionTitle title="Top Sellers" sub="By order volume"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {SELLERS_DB.filter(s=>s.orders>0).sort((a,b)=>b.orders-a.orders).map((s,i) => (
                <div key={s.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:i<3?`1px solid ${T.border}`:"none" }}>
                  <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                    <span style={{ fontSize:14, fontWeight:800, color:T.muted, width:20 }}>#{i+1}</span>
                    <div>
                      <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{s.name}</div>
                      <div style={{ fontSize:11, color:T.muted }}>{s.city}</div>
                    </div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:13, fontWeight:700, color:T.primary }}>{s.orders} orders</div>
                    <div style={{ fontSize:11, color:T.accentAlt }}>★ {s.rating}</div>
                  </div>
                </div>
              ))}
            </Card>
          </>
        )}
      </div>
      <BottomNav tabs={tabs} active={tab} setActive={setTab}/>
    </div>
  );
}

// ── 3. SELLER PORTAL ──────────────────────────
function SellerPortal({ onLogout }) {
  const [tab, setTab] = useState("dashboard");
  const [items, setItems] = useState(FOOD_ITEMS.slice(0,3));
  const [isOpen, setIsOpen] = useState(true);
  const [toast, showToast] = useToast();
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({ name:"", nameTE:"", price:"", cat:"Meals", veg:true });
  const [orders] = useState([
    { id:"ORD-281", items:"Banana Leaf Meals x2", buyer:"Gopal R.", status:"new", amount:240, time:"2 min ago" },
    { id:"ORD-279", items:"Masala Chai x3", buyer:"Sunita D.", status:"preparing", amount:60, time:"18 min ago" },
    { id:"ORD-277", items:"Idli Sambar x2", buyer:"Rami R.", status:"delivered", amount:100, time:"1 hr ago" },
  ]);
  const [orderList, setOrderList] = useState(orders);

  const tabs = [
    { id:"dashboard", icon:"📊", label:"Dashboard" },
    { id:"menu",      icon:"🍽", label:"Menu" },
    { id:"orders",    icon:"📦", label:"Orders" },
    { id:"earnings",  icon:"💰", label:"Earnings" },
    { id:"profile",   icon:"🏪", label:"Store" },
  ];

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:T.surface }}>
      <Toast toast={toast}/>
      <RoleHeader role="seller" name="Annapurna Kitchen" onLogout={onLogout}/>
      <div style={{ flex:1, overflowY:"auto", padding:16, paddingBottom:80 }}>

        {tab==="dashboard" && (
          <>
            {/* Store Status Toggle */}
            <Card style={{ padding:16, marginBottom:14, background: isOpen?"#E0F5EE":"#FFF0E8", border:`1.5px solid ${isOpen?T.jade:T.accent}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, color:T.ink }}>Store Status</div>
                  <div style={{ fontSize:13, color: isOpen?T.jade:T.accent, fontWeight:600 }}>
                    {isOpen ? "✅ Open · Accepting Orders" : "⛔ Closed · Not Accepting"}
                  </div>
                </div>
                <Toggle enabled={isOpen}/>
              </div>
              <div style={{ marginTop:10 }}>
                <Btn full variant={isOpen?"danger":"jade"} size="sm" onClick={()=>{ setIsOpen(!isOpen); showToast(isOpen?"Store closed":"Store is now open ✓"); }}>
                  {isOpen ? "Close Store" : "Open Store"}
                </Btn>
              </div>
            </Card>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10, marginBottom:14 }}>
              <StatCard icon="📦" label="Today's Orders" value="14" sub="+3 from yesterday" color={T.primary}/>
              <StatCard icon="💰" label="Today's Earnings" value="₹1,680" sub="100% yours" color={T.jade}/>
              <StatCard icon="⭐" label="Rating" value="4.8" sub="From 342 reviews" color={T.accentAlt}/>
              <StatCard icon="⚡" label="Avg Prep Time" value="12 min" sub="Last 30 orders" color={T.accent}/>
            </div>

            <SectionTitle title="Subscription Status"/>
            <Card style={{ padding:14, marginBottom:14, background:"#E0F0FF", border:`1px solid ${T.primary}44` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:T.primary }}>Monthly Plan — Active</div>
                  <div style={{ fontSize:12, color:T.muted }}>Renews June 15, 2026 · ₹499/month</div>
                </div>
                <Badge label="ACTIVE" color={T.jade} bg="#E0F5EE"/>
              </div>
              <div style={{ marginTop:10, height:4, background:T.border, borderRadius:4 }}>
                <div style={{ height:"100%", width:"45%", background:T.primary, borderRadius:4 }}/>
              </div>
              <div style={{ fontSize:11, color:T.muted, marginTop:4 }}>15 days remaining</div>
            </Card>

            <SectionTitle title="Pending Orders" action={<span style={{ fontSize:12, color:T.accent, fontWeight:700, cursor:"pointer" }}>See all</span>}/>
            {orderList.filter(o=>o.status!=="delivered").map(o => (
              <Card key={o.id} style={{ padding:12, marginBottom:8 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, color:T.muted }}>#{o.id}</span>
                  <Badge label={o.status.toUpperCase()} color={o.status==="new"?T.accent:T.jade} bg={o.status==="new"?"#FFF0E8":"#E0F5EE"}/>
                </div>
                <div style={{ fontSize:13, fontWeight:700, color:T.ink, marginBottom:4 }}>{o.items}</div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:12, color:T.muted }}>{o.buyer} · {o.time}</span>
                  <span style={{ fontSize:14, fontWeight:800, color:T.primary }}>₹{o.amount}</span>
                </div>
                {o.status==="new" && (
                  <div style={{ display:"flex", gap:8, marginTop:10 }}>
                    <Btn size="sm" variant="jade" full onClick={()=>{ setOrderList(orderList.map(x=>x.id===o.id?{...x,status:"preparing"}:x)); showToast("Order accepted ✓"); }}>Accept</Btn>
                    <Btn size="sm" variant="danger" full onClick={()=>{ setOrderList(orderList.filter(x=>x.id!==o.id)); showToast("Order rejected"); }}>Reject</Btn>
                  </div>
                )}
                {o.status==="preparing" && (
                  <Btn size="sm" variant="primary" full style={{ marginTop:10 }} onClick={()=>{ setOrderList(orderList.map(x=>x.id===o.id?{...x,status:"ready"}:x)); showToast("Marked as ready ✓"); }}>Mark Ready for Pickup</Btn>
                )}
              </Card>
            ))}
          </>
        )}

        {tab==="menu" && (
          <>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div>
                <div style={{ fontSize:17, fontWeight:800, color:T.ink }}>Menu Manager</div>
                <div style={{ fontSize:12, color:T.muted }}>{items.length} items</div>
              </div>
              <Btn variant="primary" size="sm" onClick={()=>setShowAddItem(true)}>+ Add Item</Btn>
            </div>

            {showAddItem && (
              <Card style={{ padding:16, marginBottom:14, border:`1.5px solid ${T.accent}` }}>
                <div style={{ fontSize:14, fontWeight:700, color:T.ink, marginBottom:12 }}>New Menu Item</div>
                <Input label="Item Name (English)" value={newItem.name} onChange={v=>setNewItem({...newItem,name:v})} placeholder="e.g. Banana Leaf Meals"/>
                <Input label="Item Name (Telugu)" value={newItem.nameTE} onChange={v=>setNewItem({...newItem,nameTE:v})} placeholder="e.g. అరటాకు భోజనం"/>
                <Input label="Price (₹)" type="number" value={newItem.price} onChange={v=>setNewItem({...newItem,price:v})} placeholder="120"/>
                <Select label="Category" value={newItem.cat} onChange={v=>setNewItem({...newItem,cat:v})} options={[
                  {value:"Meals",label:"Meals"},{value:"Tiffin",label:"Tiffin"},
                  {value:"Biryani",label:"Biryani"},{value:"Drinks",label:"Drinks"},{value:"Snacks",label:"Snacks"},
                ]}/>
                <div style={{ display:"flex", gap:8 }}>
                  <Btn variant="jade" full onClick={()=>{
                    if(!newItem.name || !newItem.price) { showToast("Fill all fields","error"); return; }
                    setItems([...items, { id:Date.now(), ...newItem, price:Number(newItem.price), rating:0, eta:"15 min", seller:"Annapurna Kitchen", emoji:"🍽" }]);
                    setNewItem({ name:"", nameTE:"", price:"", cat:"Meals", veg:true });
                    setShowAddItem(false);
                    showToast("Item added ✓");
                  }}>Save Item</Btn>
                  <Btn variant="secondary" full onClick={()=>setShowAddItem(false)}>Cancel</Btn>
                </div>
              </Card>
            )}

            {items.map(item => (
              <Card key={item.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                  <div style={{ fontSize:36, width:50, textAlign:"center" }}>{item.emoji||"🍽"}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:800, color:T.ink }}>{item.name}</div>
                    <div style={{ fontSize:12, color:T.muted, marginBottom:4 }}>{item.nameTE} · {item.cat}</div>
                    <div style={{ display:"flex", gap:10 }}>
                      <span style={{ fontSize:15, fontWeight:800, color:T.accent }}>₹{item.price}</span>
                      <Badge label={item.veg?"VEG":"NON-VEG"} color={item.veg?T.jade:T.danger} bg={item.veg?"#E0F5EE":"#FEE"}/>
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    <Toggle enabled={true}/>
                    <button onClick={()=>{ setItems(items.filter(i=>i.id!==item.id)); showToast("Item removed"); }} style={{ background:"none", border:"none", color:T.danger, fontSize:18, cursor:"pointer" }}>🗑</button>
                  </div>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab==="orders" && (
          <>
            <SectionTitle title="All Orders"/>
            {orderList.map(o => (
              <Card key={o.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, color:T.muted }}>#{o.id}</span>
                  <Badge label={o.status.toUpperCase()} color={o.status==="delivered"?T.jade:o.status==="new"?T.accent:T.primary}/>
                </div>
                <div style={{ fontSize:14, fontWeight:700, color:T.ink, marginBottom:4 }}>{o.items}</div>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:12, color:T.muted }}>{o.buyer} · {o.time}</span>
                  <span style={{ fontSize:14, fontWeight:800, color:T.primary }}>₹{o.amount}</span>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab==="earnings" && (
          <>
            <Card style={{ padding:20, marginBottom:14, background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, border:"none" }}>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.7)", marginBottom:4 }}>This Month's Earnings</div>
              <div style={{ fontSize:36, fontWeight:900, color:"#fff" }}>₹42,360</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.8)", marginTop:4 }}>↑ 18% vs last month</div>
              <div style={{ marginTop:12, padding:"8px 12px", background:"rgba(255,255,255,0.15)", borderRadius:10 }}>
                <div style={{ fontSize:12, color:"rgba(255,255,255,0.8)" }}>Subscription: ₹499/mo · Commission: ₹0</div>
              </div>
            </Card>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
              <StatCard icon="📦" label="Orders" value="342" color={T.primary}/>
              <StatCard icon="💳" label="Paid Out" value="₹38K" color={T.jade}/>
              <StatCard icon="⏳" label="Pending" value="₹4.3K" color={T.accentAlt}/>
            </div>

            <SectionTitle title="Weekly Trend"/>
            <Card style={{ padding:16, marginBottom:16 }}>
              {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d,i)=>{
                const vals=[1200,1800,1400,2100,1700,3200,2800];
                const pct=(vals[i]/3200)*100;
                return (
                  <div key={d} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                    <div style={{ width:28, fontSize:12, color:T.muted, fontWeight:600 }}>{d}</div>
                    <div style={{ flex:1, height:16, background:T.border, borderRadius:8 }}>
                      <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg,${T.accent},#D45F10)`, borderRadius:8 }}/>
                    </div>
                    <div style={{ width:44, fontSize:12, fontWeight:700, color:T.primary, textAlign:"right" }}>₹{vals[i]}</div>
                  </div>
                );
              })}
            </Card>
          </>
        )}

        {tab==="profile" && (
          <>
            <Card style={{ padding:16, marginBottom:14 }}>
              <div style={{ textAlign:"center", paddingBottom:16, borderBottom:`1px solid ${T.border}`, marginBottom:14 }}>
                <div style={{ fontSize:48, marginBottom:8 }}>🍱</div>
                <div style={{ fontSize:18, fontWeight:800, color:T.ink }}>Annapurna Kitchen</div>
                <div style={{ fontSize:13, color:T.muted }}>Temple Street, Srikalahasti</div>
                <div style={{ marginTop:8, display:"flex", gap:8, justifyContent:"center" }}>
                  <Badge label="FOOD" color={T.accent} bg="#FFF0E8"/>
                  <Badge label="VEG ONLY" color={T.jade} bg="#E0F5EE"/>
                  <Badge label="ONDC VERIFIED" color={T.primary} bg="#E0F0FF"/>
                </div>
              </div>
              {[
                ["Owner", "Smt. Kamala Devi"],
                ["Phone", "+91 94405 XXXXX"],
                ["FSSAI", "11224811000123"],
                ["GST", "37AABCU9999K1Z8"],
                ["Hours", "6:00 AM – 10:00 PM"],
                ["Categories", "Meals, Tiffin, Drinks"],
              ].map(([k,v]) => (
                <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${T.border}` }}>
                  <span style={{ fontSize:13, color:T.muted }}>{k}</span>
                  <span style={{ fontSize:13, fontWeight:600, color:T.ink }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop:14 }}>
                <Btn variant="ghost" full>Edit Profile</Btn>
              </div>
            </Card>
          </>
        )}
      </div>
      <BottomNav tabs={tabs} active={tab} setActive={setTab}/>
    </div>
  );
}

// ── 4. CONSUMER PORTAL ────────────────────────
function ConsumerPortal({ onLogout }) {
  const [tab, setTab] = useState("home");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [toast, showToast] = useToast();
  const [catFilter, setCatFilter] = useState("food");
  const [hotelFilter, setHotelFilter] = useState("all");
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [lang, setLang] = useState("en");

  const t = (en, te) => lang==="te" ? te : en;

  const tabs = [
    { id:"home",    icon:"🏠", label:t("Home","హోమ్") },
    { id:"food",    icon:"🍽", label:t("Food","భోజనం") },
    { id:"stays",   icon:"🏨", label:t("Stays","వసతి") },
    { id:"orders",  icon:"📦", label:t("Orders","ఆర్డర్లు") },
    { id:"profile", icon:"👤", label:t("Me","నేను") },
  ];

  const cartCount = cart.reduce((s,c)=>s+c.qty,0);
  const cartTotal = cart.reduce((s,c)=>s+c.price*c.qty,0);

  const addToCart = (item) => {
    setCart(prev => {
      const ex = prev.find(c=>c.id===item.id);
      if(ex) return prev.map(c=>c.id===item.id?{...c,qty:c.qty+1}:c);
      return [...prev, {...item, qty:1}];
    });
    showToast(t("Added to cart ✓","కార్ట్‌కు జోడించబడింది ✓"));
  };

  const removeFromCart = (id) => setCart(prev => prev.map(c=>c.id===id?{...c,qty:c.qty-1}:c).filter(c=>c.qty>0));

  const placeOrder = () => {
    setCart([]);
    setCartOpen(false);
    setOrdered(true);
    setTimeout(()=>setOrdered(false),3500);
  };

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:T.surface }}>
      <Toast toast={toast}/>
      {ordered && (
        <div style={{ position:"fixed", inset:0, background:`linear-gradient(135deg,${T.gradA}F2,${T.gradB}F2)`, zIndex:9998, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16 }}>
          <div style={{ fontSize:72 }}>🙏</div>
          <div style={{ fontSize:24, fontWeight:900, color:"#fff" }}>Order Confirmed!</div>
          <div style={{ fontSize:14, color:"rgba(255,255,255,0.8)", textAlign:"center" }}>Routed via ONDC Open Network<br/>Direct to local business · Zero commission</div>
          <div style={{ background:"rgba(255,255,255,0.15)", padding:"8px 20px", borderRadius:20, color:"#fff", fontSize:13, fontFamily:"monospace" }}>
            #INTOWN-{Math.random().toString(36).slice(2,8).toUpperCase()}
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, padding:"14px 18px 12px", position:"sticky", top:0, zIndex:100 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ fontSize:22, fontWeight:900, color:"#fff", fontFamily:"'Playfair Display',Georgia,serif" }}>InTown</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", fontWeight:600 }}>ONDC</div>
          </div>
          <div style={{ display:"flex", gap:10, alignItems:"center" }}>
            <button onClick={()=>setLang(l=>l==="en"?"te":"en")} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:16, padding:"4px 10px", color:"#fff", fontSize:12, fontWeight:700, cursor:"pointer" }}>
              {lang==="en"?"తె":"EN"}
            </button>
            <button onClick={()=>setCartOpen(true)} style={{ position:"relative", background:cartCount>0?T.accent:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, width:34, height:34, cursor:"pointer", fontSize:16 }}>
              🛒
              {cartCount>0 && <div style={{ position:"absolute", top:-4, right:-4, background:T.danger, color:"#fff", width:16, height:16, borderRadius:"50%", fontSize:10, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{cartCount}</div>}
            </button>
            <button onClick={onLogout} style={{ background:"rgba(255,255,255,0.12)", border:"none", borderRadius:8, padding:"5px 10px", color:"#fff", fontSize:11, fontWeight:600, cursor:"pointer" }}>Exit</button>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:10, background:"rgba(255,255,255,0.1)", borderRadius:10, padding:"7px 12px" }}>
          <span>📍</span>
          <span style={{ color:"#fff", fontSize:13, fontWeight:500 }}>{t("Near Srikalahasti Temple","శ్రీకాళహస్తి దేవాలయం సమీపం")}</span>
          <span style={{ color:T.accentAlt, fontSize:11, marginLeft:"auto", fontWeight:600 }}>{t("Change","మార్చు")}</span>
        </div>
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:16, paddingBottom:80 }}>

        {tab==="home" && (
          <>
            {/* Hero */}
            <div style={{ background:T.ink, borderRadius:20, padding:"20px 20px 18px", marginBottom:14, position:"relative", overflow:"hidden" }}>
              <div style={{ position:"absolute", right:-20, top:-20, width:120, height:120, borderRadius:"50%", background:`${T.accent}22` }}/>
              <div style={{ position:"relative" }}>
                <Badge label="ONDC • ZERO COMMISSION" color="#7FFFC4" bg="rgba(13,122,85,0.4)"/>
                <div style={{ fontSize:22, fontWeight:800, color:"#fff", marginTop:10, marginBottom:6, fontFamily:"'Playfair Display',Georgia,serif" }}>
                  {t("Order Local.","స్థానికంగా ఆర్డర్.")} <br/>{t("Support Srikalahasti.","శ్రీకాళహస్తిని మద్దతివ్వండి.")}
                </div>
                <div style={{ fontSize:12, color:"#8AA4B8" }}>{t("No middleman. 100% earnings to local sellers.","మధ్యవర్తి లేదు. 100% స్థానిక వ్యాపారులకు.")}</div>
                <div style={{ display:"flex", gap:20, marginTop:14 }}>
                  {[["🏪","240+",t("Sellers","వ్యాపారులు")],["⚡","8 min",t("Delivery","డెలివరీ")],["💰","₹0",t("Commission","కమీషన్")]].map(([icon,val,label])=>(
                    <div key={label}><div style={{ color:T.accentAlt, fontSize:13, fontWeight:700 }}>{icon} {val}</div><div style={{ color:"#8AA4B8", fontSize:11 }}>{label}</div></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
              {[
                { icon:"🍽", label:t("Food & Tiffins","భోజనం & టిఫిన్"), sub:t("240+ sellers","240+ వ్యాపారులు"), color:T.accent, tab:"food" },
                { icon:"🏨", label:t("Hotels & Stays","హోటళ్లు & వసతి"), sub:t("48 properties","48 ఆస్తులు"), color:T.primary, tab:"stays" },
              ].map(q => (
                <Card key={q.tab} onClick={()=>setTab(q.tab)} style={{ padding:16, cursor:"pointer", border:`1.5px solid ${q.color}22` }}>
                  <div style={{ fontSize:28, marginBottom:8 }}>{q.icon}</div>
                  <div style={{ fontSize:14, fontWeight:800, color:T.ink }}>{q.label}</div>
                  <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{q.sub}</div>
                </Card>
              ))}
            </div>

            {/* Festival Alert */}
            <Card style={{ padding:14, marginBottom:14, background:"#FFF8E8", border:`1.5px solid ${T.accentAlt}55` }}>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ fontSize:24 }}>🎪</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{t("Karthika Masam","కార్తీక మాసం")} — {t("High Demand","అధిక డిమాండ్")}</div>
                  <div style={{ fontSize:12, color:T.muted }}>{t("Book accommodation early · Limited rooms available","త్వరగా వసతి బుక్ చేయండి")}</div>
                </div>
              </div>
            </Card>

            {/* Featured Food */}
            <SectionTitle title={t("Popular Food","ప్రముఖ భోజనం")} action={<span onClick={()=>setTab("food")} style={{ fontSize:12, color:T.accent, cursor:"pointer", fontWeight:700 }}>{t("See all","అన్నీ")}</span>}/>
            <div style={{ display:"flex", gap:10, overflowX:"auto", paddingBottom:4 }}>
              {FOOD_ITEMS.map(item => (
                <div key={item.id} onClick={()=>addToCart(item)} style={{
                  background:T.card, borderRadius:16, padding:14, minWidth:150, flexShrink:0,
                  border:`1px solid ${T.border}`, cursor:"pointer",
                  boxShadow:"0 2px 8px rgba(11,79,108,0.06)",
                }}>
                  <div style={{ fontSize:36, marginBottom:8, textAlign:"center" }}>{item.emoji}</div>
                  <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{lang==="te"?item.nameTE:item.name}</div>
                  <div style={{ fontSize:11, color:T.muted, marginBottom:8 }}>{item.cat} · {item.eta}</div>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontSize:14, fontWeight:800, color:T.accent }}>₹{item.price}</span>
                    <span style={{ fontSize:18, background:T.accent, color:"#fff", width:26, height:26, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>+</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="food" && (
          <>
            <SectionTitle title={t("Food & Tiffins","భోజనం & టిఫిన్లు")} sub={`${FOOD_ITEMS.length} ${t("items nearby","దగ్గరలో")}`}/>
            <div style={{ display:"flex", gap:8, marginBottom:14, overflowX:"auto" }}>
              {["All","Meals","Tiffin","Biryani","Drinks","Snacks"].map(c=>(
                <button key={c} onClick={()=>setCatFilter(c.toLowerCase())} style={{
                  padding:"6px 14px", borderRadius:20, border:"none", whiteSpace:"nowrap",
                  background:catFilter===c.toLowerCase()?T.accent:T.card,
                  color:catFilter===c.toLowerCase()?"#fff":T.muted,
                  fontSize:12, fontWeight:700, cursor:"pointer",
                  border:catFilter===c.toLowerCase()?"none":`1px solid ${T.border}`,
                }}>{c}</button>
              ))}
            </div>
            {FOOD_ITEMS.filter(i=>catFilter==="all"||i.cat.toLowerCase()===catFilter||catFilter==="food").map(item=>(
              <Card key={item.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                  <div style={{ fontSize:42, width:56, textAlign:"center" }}>{item.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:800, color:T.ink }}>{lang==="te"?item.nameTE:item.name}</div>
                    <div style={{ fontSize:12, color:T.muted, margin:"2px 0" }}>{item.seller} · ⚡{item.eta}</div>
                    <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                      <span style={{ fontSize:15, fontWeight:800, color:T.accent }}>₹{item.price}</span>
                      <span style={{ fontSize:12, color:T.accentAlt }}>★{item.rating}</span>
                      <Badge label={item.veg?"VEG":"NON-VEG"} color={item.veg?T.jade:T.danger}/>
                    </div>
                  </div>
                  <Btn size="sm" variant="primary" onClick={()=>addToCart(item)}>+ {t("Add","జోడించు")}</Btn>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab==="stays" && (
          <>
            <SectionTitle title={t("Stays & Accommodation","వసతి & వసతిగృహాలు")}/>
            <div style={{ display:"flex", gap:8, marginBottom:14, overflowX:"auto" }}>
              {["All","Hotel","Homestay","Resort","Lodge"].map(t2=>(
                <button key={t2} onClick={()=>setHotelFilter(t2.toLowerCase())} style={{
                  padding:"6px 14px", borderRadius:20, border:"none", whiteSpace:"nowrap",
                  background:hotelFilter===t2.toLowerCase()?T.primary:T.card,
                  color:hotelFilter===t2.toLowerCase()?"#fff":T.muted,
                  fontSize:12, fontWeight:700, cursor:"pointer",
                  border:hotelFilter===t2.toLowerCase()?"none":`1px solid ${T.border}`,
                }}>{t2}</button>
              ))}
            </div>

            {selectedHotel ? (
              <div>
                <button onClick={()=>setSelectedHotel(null)} style={{ background:"none", border:"none", color:T.primary, fontWeight:700, fontSize:14, cursor:"pointer", marginBottom:12, display:"flex", alignItems:"center", gap:6 }}>← {t("Back","వెనక్కి")}</button>
                <Card style={{ padding:0, marginBottom:14, overflow:"hidden" }}>
                  <div style={{ background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, padding:"32px 20px", textAlign:"center" }}>
                    <div style={{ fontSize:56, marginBottom:8 }}>{selectedHotel.emoji}</div>
                    <div style={{ fontSize:20, fontWeight:900, color:"#fff" }}>{selectedHotel.name}</div>
                    <div style={{ fontSize:13, color:"rgba(255,255,255,0.7)" }}>{selectedHotel.type} · {selectedHotel.city}</div>
                    <div style={{ fontSize:24, fontWeight:900, color:T.accentAlt, marginTop:8 }}>₹{selectedHotel.price}/night</div>
                  </div>
                  <div style={{ padding:16 }}>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:14 }}>
                      {selectedHotel.amenities.map(a=><Badge key={a} label={a} color={T.primary} bg="#E0F0FF"/>)}
                    </div>
                    <div style={{ fontSize:13, fontWeight:700, color:T.ink, marginBottom:8 }}>{selectedHotel.available} rooms available</div>
                    <Input label="Check-in Date" type="date" value={checkIn} onChange={setCheckIn}/>
                    <Input label="Check-out Date" type="date" value={checkOut} onChange={setCheckOut}/>
                    <Btn variant="primary" full size="lg" onClick={()=>{
                      if(!checkIn||!checkOut){ showToast(t("Select dates","తేదీలు ఎంచుకోండి"),"error"); return; }
                      setSelectedHotel(null);
                      setOrdered(true);
                      setTimeout(()=>setOrdered(false),3500);
                    }}>
                      {t("Book Now via ONDC","ఇప్పుడు ONDC ద్వారా బుక్ చేయండి")} →
                    </Btn>
                  </div>
                </Card>
              </div>
            ) : (
              HOTELS.filter(h=>hotelFilter==="all"||h.type.toLowerCase()===hotelFilter).map(hotel=>(
                <Card key={hotel.id} onClick={()=>setSelectedHotel(hotel)} style={{ padding:14, marginBottom:10 }}>
                  <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                    <div style={{ fontSize:42, width:56, textAlign:"center" }}>{hotel.emoji}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:14, fontWeight:800, color:T.ink, marginBottom:3 }}>{hotel.name}</div>
                      <div style={{ fontSize:12, color:T.muted, marginBottom:6 }}>{hotel.type} · {hotel.city} · ★{hotel.rating}</div>
                      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                        {hotel.amenities.slice(0,3).map(a=><Badge key={a} label={a} color={T.primary} bg="#E0F0FF"/>)}
                      </div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:16, fontWeight:900, color:T.primary }}>₹{hotel.price}</div>
                      <div style={{ fontSize:11, color:T.muted }}>/night</div>
                      <div style={{ fontSize:11, color:T.jade, marginTop:4 }}>{hotel.available} left</div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </>
        )}

        {tab==="orders" && (
          <>
            <SectionTitle title={t("My Orders","నా ఆర్డర్లు")}/>
            {[
              { id:"INTOWN-X7K2", items:"Banana Leaf Meals x2", seller:"Annapurna Kitchen", status:"delivered", time:"Today 1:30 PM", total:240 },
              { id:"INTOWN-M4N8", items:"Hotel Kalavathi · 2 nights", seller:"Hotel Kalavathi", status:"confirmed", time:"Today 10:00 AM", total:2400 },
              { id:"INTOWN-P3R9", items:"Pesarattu x3", seller:"Annapurna Kitchen", status:"out-for-delivery", time:"Today 7:45 AM", total:135 },
            ].map(o => (
              <Card key={o.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, color:T.muted }}>#{o.id}</span>
                  <Badge label={o.status.toUpperCase().replace("-"," ")} color={o.status==="delivered"?T.jade:o.status==="out-for-delivery"?T.primary:T.accentAlt}/>
                </div>
                <div style={{ fontSize:14, fontWeight:700, color:T.ink, marginBottom:4 }}>{o.items}</div>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontSize:12, color:T.muted }}>{o.seller} · {o.time}</span>
                  <span style={{ fontSize:14, fontWeight:800, color:T.accent }}>₹{o.total}</span>
                </div>
                <div style={{ marginTop:6, fontSize:11, color:T.jade }}>✓ ₹0 commission · Direct to seller</div>
              </Card>
            ))}
          </>
        )}

        {tab==="profile" && (
          <>
            <Card style={{ padding:20, marginBottom:14, background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, border:"none" }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:52, marginBottom:8 }}>🧑</div>
                <div style={{ fontSize:20, fontWeight:800, color:"#fff" }}>Gopal Rao</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.7)" }}>+91 98765 XXXXX · Srikalahasti</div>
                <Badge label="ONDC VERIFIED USER" color="#7FFFC4" bg="rgba(13,122,85,0.35)"/>
              </div>
            </Card>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
              <StatCard icon="📦" label="Total Orders" value="24" color={T.primary}/>
              <StatCard icon="💰" label="Total Spent" value="₹8,240" color={T.jade}/>
              <StatCard icon="⭐" label="Avg Rating Given" value="4.7" color={T.accentAlt}/>
              <StatCard icon="💸" label="Commission Paid" value="₹0" color={T.danger}/>
            </div>
            {["My Addresses","Payment Methods","Order History","Language Settings","Notifications","Help & Support","Logout"].map((item,i,arr)=>(
              <div key={item} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", borderBottom:i<arr.length-1?`1px solid ${T.border}`:"none", cursor:"pointer" }}>
                <span style={{ fontSize:14, fontWeight:500, color:item==="Logout"?T.danger:T.ink }}>{item}</span>
                <span style={{ color:T.muted }}>›</span>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Cart Drawer */}
      {cartOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:300, background:"rgba(13,27,42,0.6)", backdropFilter:"blur(4px)", display:"flex", alignItems:"flex-end" }} onClick={()=>setCartOpen(false)}>
          <div onClick={e=>e.stopPropagation()} style={{ background:T.card, borderRadius:"20px 20px 0 0", width:"100%", maxHeight:"75vh", overflow:"auto", padding:"20px 18px 28px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
              <div style={{ fontSize:18, fontWeight:800, color:T.ink }}>🛒 {t("Your Cart","మీ కార్ట్")}</div>
              <button onClick={()=>setCartOpen(false)} style={{ background:T.surface, border:"none", borderRadius:"50%", width:28, height:28, cursor:"pointer", fontSize:14 }}>✕</button>
            </div>
            {cart.length===0 ? (
              <div style={{ textAlign:"center", padding:"32px 0", color:T.muted }}>
                <div style={{ fontSize:48, marginBottom:8 }}>🛒</div>
                <div style={{ fontWeight:600 }}>{t("Cart is empty","కార్ట్ ఖాళీగా ఉంది")}</div>
              </div>
            ) : (
              <>
                {cart.map(c=>(
                  <div key={c.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:`1px solid ${T.border}` }}>
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, color:T.ink }}>{lang==="te"?c.nameTE:c.name}</div>
                      <div style={{ fontSize:13, color:T.accent, fontWeight:700 }}>₹{c.price * c.qty}</div>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <button onClick={()=>removeFromCart(c.id)} style={{ width:26,height:26,borderRadius:"50%",border:`1.5px solid ${T.danger}`,background:"none",cursor:"pointer",color:T.danger,fontWeight:700 }}>−</button>
                      <span style={{ fontWeight:700 }}>{c.qty}</span>
                      <button onClick={()=>addToCart(c)} style={{ width:26,height:26,borderRadius:"50%",border:"none",background:T.accent,cursor:"pointer",color:"#fff",fontWeight:700 }}>+</button>
                    </div>
                  </div>
                ))}
                <div style={{ background:T.surface, borderRadius:12, padding:"12px 14px", margin:"14px 0" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                    <span style={{ fontSize:13, color:T.muted }}>{t("Subtotal","సబ్‌టోటల్")}</span>
                    <span style={{ fontWeight:700 }}>₹{cartTotal}</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                    <span style={{ fontSize:13, color:T.jade }}>{t("Platform Commission","ONDC కమీషన్")}</span>
                    <span style={{ fontWeight:700, color:T.jade }}>₹0</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", borderTop:`1px solid ${T.border}`, paddingTop:8 }}>
                    <span style={{ fontWeight:700 }}>{t("Total","మొత్తం")}</span>
                    <span style={{ fontSize:18, fontWeight:900, color:T.accent }}>₹{cartTotal}</span>
                  </div>
                </div>
                <Btn full variant="dark" size="lg" onClick={placeOrder}>
                  🙏 {t("Place Order via ONDC","ONDC ద్వారా ఆర్డర్ చేయండి")} →
                </Btn>
                <div style={{ textAlign:"center", marginTop:8, fontSize:11, color:T.muted }}>🔒 Secure · Local First · Direct Payment</div>
              </>
            )}
          </div>
        </div>
      )}

      <BottomNav tabs={tabs} active={tab} setActive={setTab}/>
    </div>
  );
}

// ── 5. DELIVERY PARTNER PORTAL ────────────────
function DeliveryPortal({ onLogout }) {
  const [tab, setTab] = useState("orders");
  const [online, setOnline] = useState(true);
  const [orders, setOrders] = useState(DELIVERY_ORDERS);
  const [toast, showToast] = useToast();
  const [activeTrip, setActiveTrip] = useState(null);

  const tabs = [
    { id:"orders",   icon:"📦", label:"Orders" },
    { id:"earnings", icon:"💰", label:"Earnings" },
    { id:"profile",  icon:"👤", label:"Profile" },
  ];

  const acceptOrder = (id) => {
    setOrders(orders.map(o=>o.id===id?{...o,status:"accepted"}:o));
    setActiveTrip(orders.find(o=>o.id===id));
    showToast("Order accepted ✓");
  };
  const rejectOrder = (id) => { setOrders(orders.filter(o=>o.id!==id)); showToast("Order declined"); };
  const completeOrder = (id) => { setOrders(orders.map(o=>o.id===id?{...o,status:"completed"}:o)); setActiveTrip(null); showToast("Delivery completed ✓"); };

  return (
    <div style={{ height:"100%", display:"flex", flexDirection:"column", background:T.surface }}>
      <Toast toast={toast}/>
      <RoleHeader role="delivery" name="Rajesh Naidu" onLogout={onLogout}/>
      <div style={{ flex:1, overflowY:"auto", padding:16, paddingBottom:80 }}>

        {/* Online Toggle */}
        <Card style={{ padding:16, marginBottom:14, background:online?"#E0F5EE":"#FFF0E8", border:`1.5px solid ${online?T.jade:T.accent}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <div style={{ fontSize:14, fontWeight:800, color:T.ink }}>Availability</div>
              <div style={{ fontSize:13, fontWeight:600, color:online?T.jade:T.accent }}>
                {online ? "🟢 Online · Ready to Deliver" : "🔴 Offline"}
              </div>
            </div>
            <Toggle enabled={online}/>
          </div>
          <Btn full variant={online?"danger":"jade"} size="sm" onClick={()=>{ setOnline(!online); showToast(online?"You are now offline":"You are now online ✓"); }} style={{ marginTop:10 }}>
            {online?"Go Offline":"Go Online"}
          </Btn>
        </Card>

        {tab==="orders" && (
          <>
            {/* Active Trip */}
            {activeTrip && (
              <Card style={{ padding:16, marginBottom:14, border:`2px solid ${T.accent}`, background:"#FFF8F4" }}>
                <div style={{ fontSize:13, fontWeight:700, color:T.accent, marginBottom:8 }}>🚨 ACTIVE DELIVERY</div>
                <div style={{ fontSize:14, fontWeight:800, color:T.ink, marginBottom:4 }}>{activeTrip.item}</div>
                <div style={{ display:"flex", flexDirection:"column", gap:4, marginBottom:12 }}>
                  <div style={{ fontSize:12, color:T.muted }}>📍 Pickup: {activeTrip.from}</div>
                  <div style={{ fontSize:12, color:T.muted }}>🏁 Drop: {activeTrip.to}</div>
                  <div style={{ fontSize:12, color:T.muted }}>📏 {activeTrip.dist} · 💰 ₹{activeTrip.earnings}</div>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <Btn variant="jade" full onClick={()=>completeOrder(activeTrip.id)}>✓ Mark Delivered</Btn>
                  <Btn variant="secondary" size="sm">🗺 Map</Btn>
                </div>
              </Card>
            )}

            <SectionTitle title="Available Orders" sub={`${orders.filter(o=>o.status==="new").length} orders waiting`}/>
            {orders.filter(o=>o.status==="new").map(o=>(
              <Card key={o.id} style={{ padding:14, marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <span style={{ fontFamily:"monospace", fontSize:11, color:T.muted }}>#{o.id}</span>
                  <span style={{ fontSize:12, color:T.muted }}>{o.time}</span>
                </div>
                <div style={{ fontSize:14, fontWeight:700, color:T.ink, marginBottom:6 }}>{o.item}</div>
                <div style={{ display:"flex", flexDirection:"column", gap:3, marginBottom:10 }}>
                  <div style={{ fontSize:12, color:T.muted }}>📍 Pickup: {o.from}</div>
                  <div style={{ fontSize:12, color:T.muted }}>🏁 Drop: {o.to}</div>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                  <div style={{ display:"flex", gap:12 }}>
                    <span style={{ fontSize:12, color:T.muted }}>📏 {o.dist}</span>
                  </div>
                  <span style={{ fontSize:18, fontWeight:900, color:T.jade }}>₹{o.earnings}</span>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <Btn variant="jade" full onClick={()=>acceptOrder(o.id)} disabled={!!activeTrip}>✓ Accept</Btn>
                  <Btn variant="secondary" full onClick={()=>rejectOrder(o.id)}>✗ Decline</Btn>
                </div>
                {activeTrip && <div style={{ fontSize:11, color:T.muted, textAlign:"center", marginTop:6 }}>Complete active trip first</div>}
              </Card>
            ))}

            {/* Completed */}
            {orders.filter(o=>o.status==="completed").length>0 && (
              <>
                <SectionTitle title="Completed Today"/>
                {orders.filter(o=>o.status==="completed").map(o=>(
                  <Card key={o.id} style={{ padding:12, marginBottom:8, opacity:0.7 }}>
                    <div style={{ display:"flex", justifyContent:"space-between" }}>
                      <div>
                        <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{o.item}</div>
                        <div style={{ fontSize:11, color:T.muted }}>{o.from} → {o.to}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:14, fontWeight:800, color:T.jade }}>+₹{o.earnings}</div>
                        <Badge label="DONE" color={T.jade} bg="#E0F5EE"/>
                      </div>
                    </div>
                  </Card>
                ))}
              </>
            )}
          </>
        )}

        {tab==="earnings" && (
          <>
            <Card style={{ padding:20, marginBottom:14, background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, border:"none" }}>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.7)", marginBottom:4 }}>Today's Earnings</div>
              <div style={{ fontSize:36, fontWeight:900, color:"#fff" }}>₹842</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.8)", marginTop:4 }}>11 trips completed</div>
              <div style={{ display:"flex", gap:16, marginTop:12 }}>
                <div><div style={{ color:T.accentAlt, fontWeight:700 }}>₹18,640</div><div style={{ fontSize:11, color:"rgba(255,255,255,0.6)" }}>This month</div></div>
                <div><div style={{ color:T.accentAlt, fontWeight:700 }}>342</div><div style={{ fontSize:11, color:"rgba(255,255,255,0.6)" }}>Total trips</div></div>
                <div><div style={{ color:T.accentAlt, fontWeight:700 }}>★4.8</div><div style={{ fontSize:11, color:"rgba(255,255,255,0.6)" }}>Rating</div></div>
              </div>
            </Card>

            <SectionTitle title="Subscription"/>
            <Card style={{ padding:14, marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:T.ink }}>Monthly Plan · Active</div>
                  <div style={{ fontSize:12, color:T.muted }}>₹349/month · Renews June 15</div>
                </div>
                <Badge label="ACTIVE" color={T.jade} bg="#E0F5EE"/>
              </div>
              <div style={{ marginTop:10, height:4, background:T.border, borderRadius:4 }}>
                <div style={{ height:"100%", width:"50%", background:T.jade, borderRadius:4 }}/>
              </div>
              <div style={{ fontSize:11, color:T.muted, marginTop:4 }}>15 days remaining</div>
            </Card>

            <SectionTitle title="Incentives"/>
            <Card style={{ padding:16, marginBottom:14 }}>
              {[
                { label:"Acceptance Bonus", desc:"10 consecutive accepts", earned:"₹50", status:"earned" },
                { label:"Peak Hour Bonus", desc:"7–9AM & 7–9PM", earned:"₹+10/trip", status:"active" },
                { label:"Rating Bonus", desc:"Rating ≥ 4.7 all month", earned:"₹200", status:"on-track" },
                { label:"Weekly Guarantee", desc:"40+ trips = ₹3,000 min", earned:"₹3,000", status:"on-track" },
              ].map((inc,i) => (
                <div key={inc.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<3?`1px solid ${T.border}`:"none" }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:700, color:T.ink }}>{inc.label}</div>
                    <div style={{ fontSize:11, color:T.muted }}>{inc.desc}</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:13, fontWeight:800, color:T.jade }}>{inc.earned}</div>
                    <Badge label={inc.status.toUpperCase()} color={inc.status==="earned"?T.jade:T.accentAlt} bg={inc.status==="earned"?"#E0F5EE":"#FFF8E8"}/>
                  </div>
                </div>
              ))}
            </Card>
          </>
        )}

        {tab==="profile" && (
          <>
            <Card style={{ padding:20, marginBottom:14, background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, border:"none" }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:52, marginBottom:8 }}>🛵</div>
                <div style={{ fontSize:20, fontWeight:800, color:"#fff" }}>Rajesh Naidu</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.7)" }}>+91 94405 XXXXX · Srikalahasti</div>
                <div style={{ marginTop:8, display:"flex", gap:8, justifyContent:"center" }}>
                  <Badge label="VERIFIED" color="#7FFFC4" bg="rgba(13,122,85,0.35)"/>
                  <Badge label="★ 4.8" color={T.accentAlt} bg="rgba(247,183,49,0.25)"/>
                </div>
              </div>
            </Card>
            {[["Vehicle","Motorcycle · KA-09-AB-1234"],["Zone","Temple Zone · Srikalahasti"],["Experience","4 months"],["Total Trips","342"],["Subscription","Monthly · Active"],["Bank Account","SBI ·····4521"]].map(([k,v])=>(
              <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"12px 0", borderBottom:`1px solid ${T.border}` }}>
                <span style={{ fontSize:13, color:T.muted }}>{k}</span>
                <span style={{ fontSize:13, fontWeight:600, color:T.ink }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:10 }}>
              <Btn variant="ghost" full>Update Documents</Btn>
              <Btn variant="ghost" full>SOS Emergency</Btn>
              <Btn variant="danger" size="sm" full onClick={onLogout}>Logout</Btn>
            </div>
          </>
        )}
      </div>
      <BottomNav tabs={tabs} active={tab} setActive={setTab}/>
    </div>
  );
}

// ── REGISTRATION FLOW ─────────────────────────
function RegisterFlow({ role, onBack, onSuccess }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:"", phone:"", email:"", city:"Srikalahasti", category:"food", plan:"monthly" });
  const [otp, setOtp] = useState("");
  const [toast, showToast] = useToast();

  const steps = {
    superadmin: ["Credentials","2FA Setup","Done"],
    admin: ["Details","Verification","Done"],
    seller: ["Business Info","Category","Subscription","Done"],
    consumer: ["Profile","Verify OTP","Done"],
    delivery: ["Personal Info","Documents","Subscription","Done"],
  }[role] || ["Info","Done"];

  return (
    <div style={{ minHeight:"100%", background:T.surface, padding:20 }}>
      <Toast toast={toast}/>
      <button onClick={onBack} style={{ background:"none", border:"none", color:T.primary, fontWeight:700, fontSize:14, cursor:"pointer", marginBottom:16, display:"flex", alignItems:"center", gap:6 }}>← Back</button>

      <div style={{ fontSize:22, fontWeight:900, color:T.ink, fontFamily:"'Playfair Display',Georgia,serif", marginBottom:4 }}>
        {roles[role].icon} Join as {roles[role].label}
      </div>
      <div style={{ fontSize:13, color:T.muted, marginBottom:20 }}>Step {step} of {steps.length}: {steps[step-1]}</div>

      {/* Progress */}
      <div style={{ display:"flex", gap:6, marginBottom:24 }}>
        {steps.map((s,i)=>(
          <div key={s} style={{ flex:1, height:4, borderRadius:4, background:i<step?T.primary:T.border, transition:"background 0.3s" }}/>
        ))}
      </div>

      {step===1 && (
        <>
          <Input label="Full Name / Business Name" value={form.name} onChange={v=>setForm({...form,name:v})} placeholder={role==="seller"?"e.g. Annapurna Kitchen":"e.g. Gopal Rao"}/>
          <Input label="Mobile Number" value={form.phone} onChange={v=>setForm({...form,phone:v})} type="tel" placeholder="+91 98765 43210"/>
          <Input label="Email Address" value={form.email} onChange={v=>setForm({...form,email:v})} type="email" placeholder="you@example.com"/>
          <Select label="City" value={form.city} onChange={v=>setForm({...form,city:v})} options={[
            {value:"Srikalahasti",label:"Srikalahasti"},{value:"Tirupati",label:"Tirupati"},{value:"Kanipakam",label:"Kanipakam"},
          ]}/>
          <Btn full variant="primary" size="lg" onClick={()=>{
            if(!form.name||!form.phone){ showToast("Fill required fields","error"); return; }
            setStep(2);
          }}>Continue →</Btn>
        </>
      )}

      {step===2 && role==="seller" && (
        <>
          <Select label="Business Category" value={form.category} onChange={v=>setForm({...form,category:v})} options={[
            {value:"food",label:"🍽 Food & Beverages"},{value:"hotel",label:"🏨 Hotel / Lodge"},
            {value:"homestay",label:"🏡 Homestay"},{value:"resort",label:"🏖 Resort"},
          ]}/>
          <Input label="FSSAI / Business Licence Number" value={form.fssai||""} onChange={v=>setForm({...form,fssai:v})} placeholder="11224811000123"/>
          <Input label="GST Number (optional)" value={form.gst||""} onChange={v=>setForm({...form,gst:v})} placeholder="37AABCU9999K1Z8"/>
          <Btn full variant="primary" size="lg" onClick={()=>setStep(3)}>Continue →</Btn>
        </>
      )}

      {step===2 && role==="consumer" && (
        <>
          <div style={{ background:T.card, borderRadius:14, padding:20, textAlign:"center", marginBottom:20 }}>
            <div style={{ fontSize:48, marginBottom:8 }}>📱</div>
            <div style={{ fontSize:16, fontWeight:700, color:T.ink, marginBottom:4 }}>OTP Sent</div>
            <div style={{ fontSize:13, color:T.muted }}>To {form.phone}</div>
          </div>
          <Input label="Enter 6-digit OTP" value={otp} onChange={setOtp} type="number" placeholder="123456"/>
          <Btn full variant="primary" size="lg" onClick={()=>{ if(otp.length<4){ showToast("Enter valid OTP","error"); return; } setStep(3); }}>Verify OTP →</Btn>
        </>
      )}

      {step===2 && role==="delivery" && (
        <>
          <Select label="Vehicle Type" value={form.vehicle||"motorcycle"} onChange={v=>setForm({...form,vehicle:v})} options={[
            {value:"motorcycle",label:"🏍 Motorcycle"},{value:"scooter",label:"🛵 Scooter"},
            {value:"bicycle",label:"🚲 Bicycle"},{value:"walking",label:"🚶 Walking"},
          ]}/>
          <Input label="Vehicle Registration Number" value={form.rc||""} onChange={v=>setForm({...form,rc:v})} placeholder="KA-09-AB-1234"/>
          <Input label="Driving Licence Number" value={form.dl||""} onChange={v=>setForm({...form,dl:v})} placeholder="KA0120220012345"/>
          <Input label="Aadhaar Number (for verification)" value={form.aadhar||""} onChange={v=>setForm({...form,aadhar:v})} type="number" placeholder="1234 5678 9012"/>
          <Btn full variant="primary" size="lg" onClick={()=>setStep(3)}>Continue →</Btn>
        </>
      )}

      {(step===2 && (role==="superadmin"||role==="admin")) && (
        <>
          <div style={{ background:"#F3E8FF", border:"1px solid #C084FC", borderRadius:12, padding:14, marginBottom:16 }}>
            <div style={{ fontSize:13, fontWeight:700, color:"#7B2FBE", marginBottom:4 }}>🔐 2FA Setup Required</div>
            <div style={{ fontSize:12, color:T.inkMid }}>Scan the QR code with Google Authenticator or enter the setup key manually.</div>
          </div>
          <div style={{ background:T.card, border:`2px dashed ${T.border}`, borderRadius:12, height:140, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:16, fontSize:13, color:T.muted }}>
            [QR Code Placeholder]
          </div>
          <Input label="Enter 6-digit Auth Code to confirm" value={otp} onChange={setOtp} type="number" placeholder="123456"/>
          <Btn full variant="primary" size="lg" onClick={()=>setStep(3)}>Confirm 2FA →</Btn>
        </>
      )}

      {step===3 && (role==="seller"||role==="delivery") && (
        <>
          <div style={{ fontSize:15, fontWeight:700, color:T.ink, marginBottom:14 }}>Choose Your Subscription Plan</div>
          {PLANS.map(plan=>(
            <div key={plan.id} onClick={()=>setForm({...form,plan:plan.id})} style={{
              background:form.plan===plan.id?`linear-gradient(135deg,${T.primary}15,${T.jade}15)`:T.card,
              border:`2px solid ${form.plan===plan.id?T.primary:T.border}`,
              borderRadius:14, padding:16, marginBottom:10, cursor:"pointer",
              transition:"all 0.2s",
            }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:16, fontWeight:800, color:T.ink }}>{plan.label}</span>
                    {plan.popular && <Badge label="POPULAR" color="#fff" bg={T.accent}/>}
                  </div>
                  <div style={{ fontSize:12, color:T.muted, marginTop:2 }}>{plan.duration} · Zero commission per order</div>
                </div>
                <div style={{ fontSize:22, fontWeight:900, color:T.primary }}>₹{plan.price}</div>
              </div>
            </div>
          ))}
          <div style={{ background:"#E0F5EE", borderRadius:12, padding:14, marginBottom:16 }}>
            <div style={{ fontSize:12, color:T.jade, fontWeight:700, marginBottom:4 }}>💡 InTown / Namma Yatri Model</div>
            <div style={{ fontSize:12, color:T.inkMid }}>Pay once. Keep 100% of every order. No per-transaction commission — ever.</div>
          </div>
          <Btn full variant="primary" size="lg" onClick={()=>{ showToast("Account created ✓"); setTimeout(()=>{ setStep(steps.length); setTimeout(onSuccess,1000); },500); }}>Pay & Activate Account →</Btn>
        </>
      )}

      {(step===3 && (role==="consumer"||role==="superadmin"||role==="admin")) && (
        <div style={{ textAlign:"center", padding:"30px 20px" }}>
          <div style={{ fontSize:64, marginBottom:16 }}>✅</div>
          <div style={{ fontSize:20, fontWeight:900, color:T.ink, marginBottom:8 }}>You're all set!</div>
          <div style={{ fontSize:14, color:T.muted, marginBottom:24 }}>Welcome to InTown. Your account is active.</div>
          <Btn full variant="primary" size="lg" onClick={onSuccess}>Enter {roles[role].label} Dashboard →</Btn>
        </div>
      )}
    </div>
  );
}

// ── LOGIN SCREEN ──────────────────────────────
function LoginScreen({ role, onBack, onLogin, onRegister }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const r = roles[role];

  return (
    <div style={{ minHeight:"100%", background:T.surface }}>
      <div style={{ background:`linear-gradient(135deg,${T.gradA},${T.gradB})`, padding:"40px 24px 60px", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", right:-40, top:-40, width:160, height:160, borderRadius:"50%", background:"rgba(255,255,255,0.06)" }}/>
        <button onClick={onBack} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:20, padding:"6px 14px", color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer", marginBottom:24 }}>← Back</button>
        <div style={{ fontSize:44, marginBottom:12 }}>{r.icon}</div>
        <div style={{ fontSize:26, fontWeight:900, color:"#fff", fontFamily:"'Playfair Display',Georgia,serif" }}>{r.label}</div>
        <div style={{ fontSize:14, color:"rgba(255,255,255,0.7)", marginTop:4 }}>Sign in to your InTown account</div>
      </div>

      <div style={{ padding:24, marginTop:-20, background:T.card, borderRadius:"20px 20px 0 0", minHeight:300 }}>
        {step===1 ? (
          <>
            <div style={{ fontSize:16, fontWeight:700, color:T.ink, marginBottom:16 }}>Enter your mobile number</div>
            <Input label="Mobile Number" value={phone} onChange={setPhone} type="tel" placeholder="+91 98765 43210"/>
            <Btn full variant="primary" size="lg" onClick={()=>{ if(phone.length<6){ return; } setStep(2); }}>Send OTP →</Btn>
            <div style={{ textAlign:"center", marginTop:20, fontSize:13, color:T.muted }}>
              Don't have an account?{" "}
              <span onClick={onRegister} style={{ color:T.accent, fontWeight:700, cursor:"pointer" }}>Register here</span>
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize:16, fontWeight:700, color:T.ink, marginBottom:4 }}>Enter OTP</div>
            <div style={{ fontSize:13, color:T.muted, marginBottom:16 }}>Sent to {phone}</div>
            <Input label="6-digit OTP" value={otp} onChange={setOtp} type="number" placeholder="123456"/>
            <Btn full variant="primary" size="lg" onClick={onLogin}>Verify & Login →</Btn>
            <div style={{ textAlign:"center", marginTop:12 }}>
              <span onClick={()=>setStep(1)} style={{ fontSize:13, color:T.accent, fontWeight:700, cursor:"pointer" }}>← Change number</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── ROLE SELECTOR (SPLASH) ────────────────────
function RoleSelector({ onSelect }) {
  return (
    <div style={{ minHeight:"100%", background:T.surface }}>
      {/* Hero */}
      <div style={{ background:`linear-gradient(160deg,${T.gradA} 0%,${T.gradB} 100%)`, padding:"48px 24px 40px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", left:-60, top:-60, width:200, height:200, borderRadius:"50%", background:"rgba(255,255,255,0.05)" }}/>
        <div style={{ position:"absolute", right:-40, bottom:-40, width:160, height:160, borderRadius:"50%", background:"rgba(255,255,255,0.04)" }}/>
        <div style={{ position:"relative" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, marginBottom:20 }}>
            <div style={{ width:52, height:52, borderRadius:16, background:"rgba(255,255,255,0.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26 }}>🪔</div>
            <div style={{ textAlign:"left" }}>
              <div style={{ fontSize:32, fontWeight:900, color:"#fff", fontFamily:"'Playfair Display',Georgia,serif", lineHeight:1 }}>InTown</div>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", fontWeight:700, letterSpacing:2 }}>HYPERLOCAL · LOCAL FIRST · ZERO COMMISSION</div>
            </div>
          </div>
          <div style={{ fontSize:15, color:"rgba(255,255,255,0.85)", maxWidth:300, margin:"0 auto", lineHeight:1.6 }}>
            Discover local food, stays & services.<br/>Subscription-based. No per-order commission. Ever.
          </div>
          <div style={{ display:"flex", gap:16, justifyContent:"center", marginTop:20 }}>
            {[["🏪","Food"],["🏨","Stays"],["🛵","Delivery"]].map(([i,l])=>(
              <div key={l} style={{ textAlign:"center" }}>
                <div style={{ fontSize:20 }}>{i}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)", marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role Cards */}
      <div style={{ padding:"20px 16px 32px" }}>
        <div style={{ fontSize:16, fontWeight:700, color:T.ink, marginBottom:4 }}>Who are you?</div>
        <div style={{ fontSize:13, color:T.muted, marginBottom:16 }}>Select your role to continue</div>
        {Object.entries(roles).map(([key, r]) => (
          <div key={key} onClick={()=>onSelect(key)} style={{
            display:"flex", alignItems:"center", gap:14,
            background:T.card, borderRadius:16, padding:"14px 16px", marginBottom:10,
            border:`1.5px solid ${T.border}`, cursor:"pointer",
            transition:"all 0.2s",
            boxShadow:"0 2px 10px rgba(11,79,108,0.06)",
          }}
          onMouseEnter={e=>{ e.currentTarget.style.borderColor=r.color; e.currentTarget.style.boxShadow=`0 4px 20px ${r.color}22`; }}
          onMouseLeave={e=>{ e.currentTarget.style.borderColor=T.border; e.currentTarget.style.boxShadow="0 2px 10px rgba(11,79,108,0.06)"; }}
          >
            <div style={{ width:48, height:48, borderRadius:14, background:r.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>{r.icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:15, fontWeight:800, color:T.ink }}>{r.label}</div>
              <div style={{ fontSize:12, color:T.muted, marginTop:2 }}>
                {key==="superadmin" && "Full platform ownership & financial control"}
                {key==="admin" && "Onboard sellers, manage partners & orders"}
                {key==="seller" && "Register your business, manage menu & orders"}
                {key==="consumer" && "Order food, book stays, track deliveries"}
                {key==="delivery" && "Accept deliveries, earn per trip"}
              </div>
            </div>
            <div style={{ color:T.muted, fontSize:18 }}>›</div>
          </div>
        ))}

        <div style={{ marginTop:16, padding:14, background:"#E0F5EE", borderRadius:12, border:`1px solid ${T.jade}33` }}>
          <div style={{ fontSize:12, color:T.jade, fontWeight:700, marginBottom:4 }}>💡 How InTown works</div>
          <div style={{ fontSize:12, color:T.inkMid, lineHeight:1.6 }}>
            Sellers pay a flat subscription fee and keep 100% of every order. No per-order commission — ever. Your money goes directly to the local business.
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ROOT APP ──────────────────────────────────
export default function InTownApp() {
  const [screen, setScreen] = useState("splash");   // splash | login | register | portal
  const [role, setRole] = useState(null);

  const portals = {
    superadmin: SuperAdminPortal,
    admin:      AdminPortal,
    seller:     SellerPortal,
    consumer:   ConsumerPortal,
    delivery:   DeliveryPortal,
  };

  const Portal = role ? portals[role] : null;

  return (
    <div style={{
      maxWidth: 420, margin:"0 auto",
      minHeight:"100vh", display:"flex", flexDirection:"column",
      fontFamily:"'DM Sans','Hind Guntur','Noto Sans',sans-serif",
      position:"relative", overflow:"hidden",
      background:T.surface,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:${T.border};border-radius:4px;}
        @keyframes slideDown{from{opacity:0;transform:translateY(-16px);}to{opacity:1;transform:translateY(0);}}
        button:focus,input:focus,select:focus{outline:none;}
        input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;}
      `}</style>

      {screen==="splash" && (
        <RoleSelector onSelect={r=>{ setRole(r); setScreen("login"); }}/>
      )}

      {screen==="login" && role && (
        <LoginScreen
          role={role}
          onBack={()=>setScreen("splash")}
          onLogin={()=>setScreen("portal")}
          onRegister={()=>setScreen("register")}
        />
      )}

      {screen==="register" && role && (
        <RegisterFlow
          role={role}
          onBack={()=>setScreen("login")}
          onSuccess={()=>setScreen("portal")}
        />
      )}

      {screen==="portal" && Portal && (
        <div style={{ display:"flex", flexDirection:"column", minHeight:"100vh" }}>
          <Portal onLogout={()=>{ setScreen("splash"); setRole(null); }}/>
        </div>
      )}
    </div>
  );
}
