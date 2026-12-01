
import {useEffect,useState} from "react"
import {NavLink,Routes,Route,useNavigate} from "react-router-dom"
import {Home,Dumbbell,Apple,BarChart3,Target,BookOpen,Settings,Search,Bell,Plus,Droplets,Flame,Scale,CheckCircle2,ChevronRight,Trash2,Menu,X,LogOut,Pencil,Save} from "lucide-react"
import {workouts as seedWorkouts,workouts,meals} from "./data"
import {apiRequest,getProfile,updateProfile} from "./api"

const goalName={
 fat_loss:"Fat Loss",
 muscle_gain:"Muscle Gain",
 maintenance:"Maintenance"
}

export default function App(){
 const [user,setUser]=useState(null)
 const [ready,setReady]=useState(false)
 const [authView,setAuthView]=useState("landing")
 const [profile,setProfile]=useState(null)
 const [water,setWater]=useState(0)
 const [waterBusy,setWaterBusy]=useState(false)
 const [logged,setLogged]=useState([])
 const [mealBusy,setMealBusy]=useState(false)
 const [sessionError,setSessionError]=useState("")

 async function acceptUser(u){
  const data=await getProfile()
  const p=data.profile||data.user||data

  setProfile(p.goal?{
   name:p.name||u.name,
   age:p.age??"",
   height:p.height??"",
   weight:p.weight??"",
   goal:p.goal,
   activity:p.activity_level||p.activity||""
  }:null)

  const hydration=await apiRequest("/hydration")
  setWater(Number(hydration.glasses)||0)
  const nutrition=await apiRequest("/nutrition")
  setLogged(nutrition.meals.map(String))
  setSessionError("")
  setUser(u)
 }

 useEffect(()=>{
  apiRequest("/me")
   .then(d=>acceptUser(d.user))
   .catch(e=>setSessionError(e.message))
   .finally(()=>setReady(true))
 },[])

 async function addWater(){
  if(waterBusy)return
  setWaterBusy(true)
  setSessionError("")
  try{
   const data=await apiRequest("/hydration","POST")
   setWater(Number(data.glasses)||0)
  }catch(e){
   setSessionError(e.message)
  }finally{
   setWaterBusy(false)
  }
 }

 async function toggleMeal(id){
  if(mealBusy)return 
  const mealId=String(id)
  setMealBusy(true)
  setSessionError("")
  try{
   if(logged.includes(mealId)){
    await apiRequest(`/nutrition/${encodeURIComponent(mealId)}`,"DELETE")
   }else{
    await apiRequest("/nutrition","POST",{meal_id:mealId})
   }
   const data=await apiRequest("/nutrition")
   setLogged(data.meals.map(String))
  }catch(e){
   setSessionError(e.message)
  }finally{
   setMealBusy(false)
  }
 }

 async function saveProfile(p){
  try{
   setSessionError("")

   await updateProfile({
    name:p.name.trim(),
    age:p.age===""?null:Number(p.age),
    height:p.height||null,
    weight:p.weight===""?null:Number(p.weight),
    goal:p.goal,
    activity:p.activity,
    activity_level:p.activity
   })

   setProfile({...p,name:p.name.trim()})
   setUser(prev=>({...prev,name:p.name.trim()}))
  }catch(e){
   setSessionError(e.message)
   throw e
  }
 }

 async function logout(){
  try{
   await apiRequest("/logout","POST")
   setWater(0)
   setLogged([])
   setUser(null)
   setProfile(null)
   setAuthView("landing")
   setSessionError("")
  }catch(e){
   setSessionError(e.message)
  }
 }

 if(!ready)return <div>Loading GlowUp...</div>

 if(!user)return <>
  {sessionError&&authView!=="landing"&&
   <p role="alert">{sessionError}</p>}
  <Auth view={authView} setView={setAuthView} onAuth={acceptUser}/>
 </>

 if(!profile)return <>
  <button onClick={logout}>Log Out</button>
  {sessionError&&<p role="alert">{sessionError}</p>}
  <Setup onDone={saveProfile}/>
 </>

 return <div className="shell">
  <Sidebar/>
  <main>
   <Top
    profile={profile}
    onLogout={logout}
    water={water}
  />
   <div className="content">
    {sessionError&&<p role="alert">{sessionError}</p>}
    <Routes>
     <Route path="/" element={<Dashboard profile={profile} water={water} addWater={addWater} waterBusy={waterBusy}/>}/>
     <Route path="/workouts" element={<Workouts key={user.id}/>}/>
     <Route path="/nutrition" element={<Nutrition profile={profile} logged={logged} toggleMeal={toggleMeal} mealBusy={mealBusy} water={water} addWater={addWater} waterBusy={waterBusy}/>}/>
     <Route path="/progress" element={<Progress key={user.id} profile={profile} water={water}/>}/>
     <Route path="/goals" element={<Goals profile={profile} setProfile={saveProfile}/>}/>
     <Route path="/resources" element={<Resources/>}/>
     <Route path="/settings" element={<SettingsPage user={user} profile={profile} onSave={saveProfile} onLogout={logout}/>}/>
    </Routes>
   </div>
  </main>
 </div>
}

function Auth({view,setView,onAuth}){
 const [name,setName]=useState("")
 const [email,setEmail]=useState("")
 const [password,setPassword]=useState("")
 const [error,setError]=useState("")
 const [busy,setBusy]=useState(false)

 async function submit(e){
  e.preventDefault()
  setError("")
  setBusy(true)

  try{
   if(view==="signup"){
    await apiRequest("/register","POST",{name,email,password})
   }

   const data=await apiRequest("/login","POST",{email,password})
   await onAuth(data.user)

  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 if(view==="landing")return <div className="landing">
  <div className="landing-nav">
   <div className="brand">GlowUp</div>
   <div className="landing-links">
    <a href="#features">Features</a>
    <a href="#about">About</a>
    <button className="ghost" onClick={()=>setView("login")}>Log In</button>
    <button className="light-btn" onClick={()=>setView("signup")}>Get Started</button>
   </div>
  </div>

  <div className="hero-wrap">
   <section className="landing-copy">
    <div className="eyebrow">YOUR GOALS. YOUR ROUTINE. YOUR PROGRESS.</div>
    <h1>Build a stronger<br/><em>version of you.</em></h1>
    <p>GlowUp brings your workouts, nutrition, hydration, goals, and progress together in one focused fitness dashboard.</p>

    <div className="hero-buttons">
     <button className="hero-primary" onClick={()=>setView("signup")}>
      Start Your GlowUp <ChevronRight/>
     </button>
     <button className="hero-secondary" onClick={()=>setView("login")}>
      I already have an account
     </button>
    </div>

    <div className="hero-stats">
     <div><b>3</b><span>fitness goals</span></div>
     <div><b>6+</b><span>workout plans</span></div>
     <div><b>1</b><span>better routine</span></div>
    </div>
   </section>

   <section className="hero-photo">
    <div className="photo-card">
     <div className="float-tag top-tag">
      <Dumbbell/>
      <span><b>Workout complete</b>Upper Body • 45 min</span>
     </div>
     <div className="float-tag bottom-tag">
      <Target/>
      <span><b>Goal: Muscle Gain</b>You're on track this week</span>
     </div>
    </div>
   </section>
  </div>

  <section id="features" className="feature-strip">
   <div>
    <span>01</span>
    <h3>Train with purpose.</h3>
    <p>Browse workouts by type and keep your weekly routine organized.</p>
   </div>
   <div>
    <span>02</span>
    <h3>Eat for your goal.</h3>
    <p>Get meal ideas based on fat loss, muscle gain, or maintenance.</p>
   </div>
   <div>
    <span>03</span>
    <h3>See your progress.</h3>
    <p>Track habits, hydration, workouts, and progress in one place.</p>
   </div>
  </section>
 </div>

 return <div className="auth-page">
  <div className="auth-visual">
   <div className="auth-brand" onClick={()=>setView("landing")}>GlowUp</div>
   <div>
    <span>FIT MIND • FIT BODY • BETTER YOU</span>
    <h1>{view==="signup"?"Your next chapter starts here.":"Welcome back."}</h1>
    <p>Consistency today. Results tomorrow.</p>
   </div>
  </div>

  <div className="auth-panel">
   <button className="back" onClick={()=>setView("landing")}>← Back to home</button>

   <form className="auth-form" onSubmit={submit}>
    <span className="auth-kicker">
     {view==="signup"?"CREATE ACCOUNT":"WELCOME BACK"}
    </span>

    <h2>{view==="signup"?"Join GlowUp":"Log in to GlowUp"}</h2>

    <p>{view==="signup"?"Create your account, then we'll personalize your fitness experience.":"Continue your fitness journey."}</p>

    {view==="signup"&&
     <label>
      Full name
      <input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/>
     </label>
    }

    <label>
     Email address
     <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
    </label>

    <label>
     Password
     <input required type="password" minLength={view==="signup"?8:undefined} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/>
    </label>

    {error&&<p role="alert" style={{color:"red"}}>{error}</p>}

    <button className="auth-submit" disabled={busy}>
     {busy?"Please wait...":view==="signup"?"Create Account":"Log In"}
     <ChevronRight/>
    </button>

    <div className="switch-auth">
     {view==="signup"?"Already have an account?":"New to GlowUp?"}
     <button type="button" onClick={()=>{
      setError("")
      setView(view==="signup"?"login":"signup")
     }}>
      {view==="signup"?"Log in":"Create an account"}
     </button>
    </div>
   </form>
  </div>
 </div>
}

function Setup({onDone}){
 const [p,setP]=useState({
  name:"",
  age:"",
  height:"",
  weight:"",
  goal:"",
  activity:""
 })

 const [busy,setBusy]=useState(false)
 const [error,setError]=useState("")

 async function save(e){
  e.preventDefault()

  if(!p.name.trim()||!p.goal||!p.activity)return

  setBusy(true)
  setError("")

  try{
   await onDone({...p,name:p.name.trim()})
  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 return <div className="setup-bg">
  <div className="setup-nav">
   <b>GlowUp</b>
   <span>FIT MIND • FIT BODY • BETTER YOU</span>
  </div>

  <form className="setup" onSubmit={save}>
   <div className="kicker">WELCOME TO GLOWUP</div>
   <h1>Start your fitness journey.</h1>
   <p>Build your profile so your dashboard, workouts, and meal recommendations can match your goals.</p>

   <label>
    Your name
    <input required placeholder="Your name" value={p.name} onChange={e=>setP({...p,name:e.target.value})}/>
   </label>

   <div className="form3">
    <label>
     Age
     <input type="number" min="1" max="120" placeholder="21" value={p.age} onChange={e=>setP({...p,age:e.target.value})}/>
    </label>

    <label>
     Height
     <input placeholder={'5\'4"'} value={p.height} onChange={e=>setP({...p,height:e.target.value})}/>
    </label>

    <label>
     Weight (lbs)
     <input type="number" min="1" step="0.1" placeholder="125" value={p.weight} onChange={e=>setP({...p,weight:e.target.value})}/>
    </label>
   </div>

   <div className="goal-title">Choose your primary goal</div>

   <div className="goal-choices">
    {[
     ["fat_loss","Fat Loss","Lean down while supporting strength"],
     ["muscle_gain","Muscle Gain","Build strength and support muscle growth"],
     ["maintenance","Maintenance","Stay balanced and maintain progress"]
    ].map(x=>
     <button key={x[0]} type="button" className={p.goal===x[0]?"picked":""} onClick={()=>setP({...p,goal:x[0]})}>
      <b>{x[1]}</b>
      <small>{x[2]}</small>
     </button>
    )}
   </div>

   <label>
    Activity level
    <select value={p.activity} onChange={e=>setP({...p,activity:e.target.value})}>
     <option value="">Select activity level</option>
     <option>Lightly Active</option>
     <option>Moderately Active</option>
     <option>Very Active</option>
    </select>
   </label>

   {error&&<p role="alert" style={{color:"#b33a3a"}}>{error}</p>}

   <button className="cta" disabled={busy||!p.name.trim()||!p.goal||!p.activity}>
    {busy?"Saving...":"Start My Journey"} <ChevronRight size={18}/>
   </button>
  </form>
 </div>
}

function Sidebar(){
 let links=[
  ["/",Home,"Dashboard"],
  ["/workouts",Dumbbell,"Workouts"],
  ["/nutrition",Apple,"Nutrition"],
  ["/progress",BarChart3,"Progress"],
  ["/goals",Target,"Goals"],
  ["/resources",BookOpen,"Resources"]
 ]

 return <aside>
  <div className="logo">GlowUp</div>
  <nav>
   {links.map(([to,I,t])=>
    <NavLink key={to} end={to==="/"} to={to}>
     <I size={20}/>{t}
    </NavLink>
   )}
  </nav>

  <NavLink
   to="/settings"
   className="aside-bottom"
   style={({isActive})=>({
    textDecoration:"none",
    cursor:"pointer",
    color:isActive?"#15231b":undefined
   })}
  >
   <Settings size={20}/>Settings
  </NavLink>
 </aside>
}

function Top({profile,onLogout,water}){
 const navigate=useNavigate()
 const [query,setQuery]=useState("")
 const [searchOpen,setSearchOpen]=useState(false)
 const [notificationsOpen,setNotificationsOpen]=useState(false)
 const [mobileMenuOpen,setMobileMenuOpen]=useState(false)

const notifications=[]

if(Number(water)<8){
 notifications.push({
  title:"Stay hydrated",
  message:`You have ${8-Number(water)} glasses of water left to reach your daily goal.`,
  path:"/nutrition"
 })
}else{
 notifications.push({
  title:"Hydration goal completed!",
  message:"You've reached your daily water goal.",
  path:"/nutrition"
 })
}

notifications.push({
 title:"Stay consistent",
 message:"Remember to complete your daily tasks.",
 path:"/"
})

notifications.push({
 title:"Keep moving",
 message:"Take some time for your workout today.",
 path:"/workouts"
})

notifications.push({
 title:"Track your goals",
 message:"Check your progress and stay on track.",
 path:"/goals"
})

 const searchItems=[
  ...workouts.map(w=>({
   name:w.name,
   category:"Workout",
   description:w.type,
   path:"/workouts"
  })),

  ...meals.map(m=>({
   name:m.name,
   category:"Nutrition",
   description:m.type,
   path:"/nutrition"
  })),

  {name:"Progressive Overload",category:"Resource",path:"/resources"},
  {name:"Protein Basics",category:"Resource",path:"/resources"},
  {name:"Rest & Recovery",category:"Resource",path:"/resources"},
  {name:"Consistency First",category:"Resource",path:"/resources"},

  {name:"Dashboard",category:"Page",path:"/"},
  {name:"Workouts",category:"Page",path:"/workouts"},
  {name:"Nutrition",category:"Page",path:"/nutrition"},
  {name:"Progress",category:"Page",path:"/progress"},
  {name:"Goals",category:"Page",path:"/goals"},
  {name:"Resources",category:"Page",path:"/resources"},
  {name:"Settings",category:"Page",path:"/settings"}
 ]

 const results=query.trim()
  ? searchItems.filter(item=>
     `${item.name} ${item.category} ${item.description || ""}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
    ).slice(0,8)
  : []

 function selectResult(item){
  navigate(item.path)
  setQuery("")
  setSearchOpen(false)
 }

 return <header>
  <div className="mobile-navigation">
  <button
    type="button"
    className="mobile-menu-btn"
    aria-label="Toggle navigation menu"
    aria-expanded={mobileMenuOpen}
    onClick={()=>setMobileMenuOpen(prev=>!prev)}
  >
    {mobileMenuOpen ? <X size={21}/> : <Menu size={21}/>}
  </button>

  {mobileMenuOpen && (
    <nav className="mobile-menu">
      {[
        ["/","Dashboard"],
        ["/workouts","Workouts"],
        ["/nutrition","Nutrition"],
        ["/progress","Progress"],
        ["/goals","Goals"],
        ["/resources","Resources"],
        ["/settings","Settings"]
      ].map(([to,label])=>(
        <NavLink
          key={to}
          to={to}
          end={to==="/"}
          onClick={()=>setMobileMenuOpen(false)}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )}
</div>

  <div
   className="search"
   style={{position:"relative"}}
   onBlur={e=>{
    if(!e.currentTarget.contains(e.relatedTarget)){
     setSearchOpen(false)
    }
   }}
  >
   <Search size={18}/>

   <input
    type="text"
    value={query}
    aria-label="Search GlowUp"
    placeholder="Search workouts, meals, or anything..."
    onFocus={()=>setSearchOpen(true)}
    onChange={e=>{
     setQuery(e.target.value)
     setSearchOpen(true)
    }}
    onKeyDown={e=>{
     if(e.key==="Escape"){
      setSearchOpen(false)
     }

     if(e.key==="Enter" && results.length>0){
      e.preventDefault()
      selectResult(results[0])
     }
    }}
    style={{
     border:"none",
     outline:"none",
     background:"transparent",
     width:"100%",
     fontSize:"inherit",
     color:"#17241d",
     minWidth:0
    }}
   />

   {query && (
    <button
     type="button"
     className="clear-search"
      aria-label="Clear search"
     onClick={()=>{
      setQuery("")
      setSearchOpen(false)
     }}
     style={{
      border:"none",
      background:"transparent",
      color:"#718078",
      cursor:"pointer",
      fontSize:"20px",
      padding:0
     }}
    >
     <X size={18}/>
    </button>
   )}

   {searchOpen && query.trim() && (
    <div style={{
     position:"absolute",
     top:"calc(100% + 10px)",
     left:0,
     right:0,
     background:"#fdfcf8",
     border:"1px solid #d9ded7",
     borderRadius:"12px",
     boxShadow:"0 12px 30px rgba(0,0,0,0.12)",
     zIndex:1000,
     maxHeight:"350px",
     overflowY:"auto"
    }}>

     <div style={{
      padding:"12px 16px",
      fontSize:"11px",
      fontWeight:700,
      letterSpacing:"1px",
      color:"#718078",
      borderBottom:"1px solid #e5e5df"
     }}>
      SEARCH RESULTS
     </div>

     {results.length===0 ? (
      <div style={{
       padding:"20px",
       color:"#718078",
       fontSize:"14px"
      }}>
       No results found for "{query}"
      </div>
     ) : (
      results.map((item,i)=>(
       <button
        key={`${item.path}-${item.name}-${i}`}
        type="button"
        onMouseDown={e=>e.preventDefault()}
        onClick={()=>selectResult(item)}
        style={{
         display:"flex",
         alignItems:"center",
         justifyContent:"space-between",
         gap:"12px",
         width:"100%",
         textAlign:"left",
         padding:"14px 16px",
         background:"transparent",
         border:"none",
         borderBottom:"1px solid #e5e5df",
         cursor:"pointer",
         color:"#17241d"
        }}
       >
        <div>
         <div style={{
          fontWeight:600,
          fontSize:"14px"
         }}>
          {item.name}
         </div>

         <div style={{
          color:"#718078",
          fontSize:"12px",
          marginTop:"4px"
         }}>
          {item.category}
          {item.description
           ? ` · ${item.description}`
           : ""}
         </div>
        </div>

        <ChevronRight size={16}/>
       </button>
      ))
     )}

    </div>
   )}

  </div>

  <div className="header-actions">
   <div style={{position:"relative"}}>
 <button
  type="button"
  className="notification-trigger"
   aria-label="Notifications"
  aria-expanded={notificationsOpen}
  onClick={()=>setNotificationsOpen(!notificationsOpen)}
  style={{
   background:"transparent",
   border:"none",
   cursor:"pointer",
   position:"relative",
   padding:"8px",
   color:"#17241d"
  }}
 >
  <Bell size={20}/>

  <span style={{
   position:"absolute",
   top:"0",
   right:"0",
   background:"#789982",
   color:"white",
   borderRadius:"50%",
   width:"17px",
   height:"17px",
   fontSize:"10px",
   display:"flex",
   alignItems:"center",
   justifyContent:"center"
  }}>
   {notifications.length}
  </span>
 </button>

 {notificationsOpen && (
  <div className="notification-dropdown" style={{
   position:"absolute",
   top:"45px",
   right:0,
   width:"320px",
   background:"#fdfcf8",
   border:"1px solid #d9ded7",
   borderRadius:"14px",
   boxShadow:"0 12px 30px rgba(0,0,0,0.12)",
   zIndex:2000
  }}>
   <div style={{
    padding:"18px",
    borderBottom:"1px solid #e5e5df"
   }}>
    <h3 style={{margin:0}}>Notifications</h3>
    <small>Your daily wellness reminders</small>
   </div>

   {notifications.map((item,i)=>(
    <button
     key={i}
     type="button"
     onClick={()=>{
      navigate(item.path)
      setNotificationsOpen(false)
     }}
     style={{
      display:"block",
      width:"100%",
      padding:"16px",
      textAlign:"left",
      background:"transparent",
      border:"none",
      borderBottom:"1px solid #e5e5df",
      cursor:"pointer",
      color:"#17241d"
     }}
    >
     <b>{item.title}</b>
     <p style={{
      fontSize:"13px",
      color:"#718078",
      margin:"6px 0 0"
     }}>
      {item.message}
     </p>
    </button>
   ))}
  </div>
 )}
</div>

   <div className="avatar">
    {profile.name?.[0]?.toUpperCase()}
   </div>

   <div>
    <b>Hi, {profile.name}</b>
    <small>{goalName[profile.goal]}</small>
   </div>

   <button
    className="dark-btn"
    onClick={onLogout}
   >
    <LogOut size={17}/> Log Out
   </button>
  </div>

 </header>
}

function Title({tag,title,sub,right}){
 return <div className="title">
  <div>
   <span>{tag}</span>
   <h1>{title}</h1>
   <p>{sub}</p>
  </div>
  {right}
 </div>
}

function Stat({icon,label,value,sub}){
 return <div className="stat">
  <div className="stat-ico">{icon}</div>
  <div>
   <small>{label}</small>
   <strong>{value}</strong>
   <em>{sub}</em>
  </div>
 </div>
}

function Dashboard({profile,water,addWater,waterBusy}){
 const [stats,setStats]=useState(null)
 const [error,setError]=useState("")
 const [tasks,setTasks]=useState([])
 const [taskTitle,setTaskTitle]=useState("")
 const [showTaskForm,setShowTaskForm]=useState(false)
 const [taskBusy,setTaskBusy]=useState(false)
 const [taskError,setTaskError]=useState("")
 const [tasksLoading,setTasksLoading]=useState(true)

 const navigate=useNavigate()

 useEffect(()=>{
  let active=true

  apiRequest("/dashboard")
   .then(data=>{if(active)setStats(data)})
   .catch(err=>{if(active)setError(err.message)})

  apiRequest("/tasks")
   .then(data=>{if(active)setTasks(data.tasks||[])})
   .catch(err=>{if(active)setTaskError(err.message)})
   .finally(()=>{if(active)setTasksLoading(false)})

  return ()=>{active=false}
 },[])

 async function addTask(e){
  e.preventDefault()
  if(!taskTitle.trim()||taskBusy)return

  setTaskBusy(true)
  setTaskError("")

  try{
   const data=await apiRequest("/tasks","POST",{
    title:taskTitle.trim()
   })

   setTasks(prev=>[...prev,data.task])
   setTaskTitle("")
   setShowTaskForm(false)
  }catch(err){
   setTaskError(err.message)
  }finally{
   setTaskBusy(false)
  }
 }

 async function toggleTask(task){
  if(taskBusy)return
  setTaskBusy(true)
  setTaskError("")

  const completed=!Boolean(Number(task.completed))

  try{
   await apiRequest(`/tasks/${task.id}`,"PUT",{completed})

   setTasks(prev=>prev.map(item=>
    item.id===task.id?{...item,completed}:item
   ))
  }catch(err){
   setTaskError(err.message)
  }finally{
   setTaskBusy(false)
  }
 }

 async function deleteTask(id){
  if(taskBusy)return
  setTaskBusy(true)
  setTaskError("")

  try{
   await apiRequest(`/tasks/${id}`,"DELETE")
   setTasks(prev=>prev.filter(task=>task.id!==id))
  }catch(err){
   setTaskError(err.message)
  }finally{
   setTaskBusy(false)
  }
 }

 const loggedMeals=meals.filter(meal=>
  (stats?.meals||[]).some(id=>String(id)===String(meal.id))
 )

 const calories=loggedMeals.reduce((sum,m)=>sum+Number(m.cal),0)
 const protein=loggedMeals.reduce((sum,m)=>sum+Number(m.protein),0)

 const activity=stats?.weeklyActivity||[0,0,0,0,0,0,0]
 const maxActivity=Math.max(...activity,1)

 const currentWeight=stats?.latestWeight??profile.weight
 const weightChange=stats?.weightChange

 const weightText=weightChange==null
  ?"No comparison yet"
  :Number(weightChange)===0
   ?"No change"
   :`${weightChange>0?"+":"-"}${Math.abs(weightChange).toFixed(1)} lbs`

 const hour=new Date().getHours()

 const greeting=hour<12
  ?"Good morning"
  :hour<18
   ?"Good afternoon"
   :"Good evening"

 const date=new Date().toLocaleDateString("en-US",{
  weekday:"long",
  month:"long",
  day:"numeric"
 })

 const completedTasks=tasks.filter(t=>Boolean(Number(t.completed))).length
 const totalTasks=tasks.length+2
 const completed=completedTasks+(water>=8?1:0)+(protein>=40?1:0)
 const completion=Math.round(completed/totalTasks*100)

 const recommendedMeals=meals.filter(m=>
  m.goals?.includes(profile.goal)
 ).slice(0,3)

 const recommendedWorkouts=seedWorkouts.slice(0,3)

 return <>

  <div className="dashboard-heading">
   <span>YOUR DAILY WELLNESS SPACE</span>
   <h1>{greeting}, {profile.name}.</h1>
   <p>{date} · A fresh opportunity to show up for yourself.</p>
  </div>

  {error&&<p role="alert" style={{color:"#b33a3a"}}>{error}</p>}

  <section className="dashboard-hero">
   <div>
    <span>THE GLOWUP JOURNEY</span>
    <h2>Become your<br/>strongest self.</h2>
    <p>Small steps. Better habits. Meaningful progress.</p>

    <button onClick={()=>navigate("/workouts")}>
     Explore Workouts <ChevronRight size={18}/>
    </button>
   </div>

   <div className="dashboard-hero-focus">
    <Target size={36}/>
    <span>YOUR CURRENT FOCUS</span>
    <h3>{goalName[profile.goal]}</h3>
    <button onClick={()=>navigate("/goals")}>
     Manage your goal <ChevronRight size={15}/>
    </button>
   </div>
  </section>

  <div className="dashboard-section-heading">
   <span>DAILY OVERVIEW</span>
   <h2>Your wellness at a glance</h2>
  </div>

  <div className="dashboard-stats">
   {[
    [<Dumbbell/>,"Workouts",stats?stats.workoutCount:"—","This week"],
    [<Flame/>,"Calories",stats?calories.toLocaleString():"—","Logged today"],
    [<Apple/>,"Protein",stats?`${protein}g`:"—","Logged today"],
    [<Scale/>,"Weight",currentWeight?`${Number(currentWeight)} lbs`:"—",weightText]
   ].map(([icon,label,value,sub])=>
    <article className="white-card dashboard-stat" key={label}>
     <div className="dashboard-stat-icon">{icon}</div>
     <span>{label}</span>
     <strong>{value}</strong>
     <p>{sub}</p>
    </article>
   )}
  </div>

  <div className="dashboard-main-grid">

   <section className="white-card dashboard-activity">
    <div className="dashboard-card-heading">
     <div>
      <span>WEEKLY ACTIVITY</span>
      <h2>Stay consistent.</h2>
      <p>Your workout activity this week.</p>
     </div>
     <div className="dashboard-stat-icon">
      <BarChart3/>
     </div>
    </div>

    <div className="dashboard-chart">
     {activity.map((count,i)=>
      <div className="dashboard-chart-column" key={i}>
       <strong>{stats?count:"—"}</strong>
       <div className="dashboard-chart-track">
        <i style={{
         height:`${count/maxActivity*100}%`
        }}/>
       </div>
       <small>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small>
      </div>
     )}
    </div>

    <button className="dashboard-text-btn" onClick={()=>navigate("/progress")}>
     View your progress <ChevronRight size={17}/>
    </button>
   </section>

   <section className="white-card dashboard-hydration">
    <div className="dashboard-card-heading">
     <div>
      <span>DAILY HYDRATION</span>
      <h2>Drink up.</h2>
      <p>Make hydration part of your routine.</p>
     </div>
     <div className="dashboard-stat-icon">
      <Droplets/>
     </div>
    </div>

    <div className="dashboard-water-number">
     {water}<small> / 8 glasses</small>
    </div>

    <div className="dashboard-water-glasses">
     {Array.from({length:8},(_,i)=>
      <div key={i} className={i<water?"filled":""}>
       <Droplets size={23}/>
      </div>
     )}
    </div>

    <div className="dashboard-progress-track">
     <i style={{width:`${Math.min(100,water/8*100)}%`}}/>
    </div>

    <p>{water>=8?"Daily hydration goal reached!":`${8-water} glasses remaining`}</p>

    <button className="dark-btn" disabled={waterBusy||water>=8} onClick={addWater}>
     <Plus size={18}/> {waterBusy?"Saving...":water>=8?"Goal reached":"Add a glass"}
    </button>
   </section>

  </div>

  <section className="white-card dashboard-tasks">
   <div className="dashboard-card-heading">
    <div>
     <span>BUILD BETTER HABITS</span>
     <h2>Today's checklist</h2>
     <p>One small achievement at a time.</p>
    </div>

    <button className="dark-btn"
     disabled={tasksLoading||taskBusy}
     onClick={()=>setShowTaskForm(prev=>!prev)}>
     <Plus size={17}/> Add Task
    </button>
   </div>

   <div className="dashboard-task-summary">
    <strong>{completed} of {totalTasks} completed</strong>
    <strong>{completion}%</strong>
   </div>

   <div className="dashboard-progress-track">
    <i style={{width:`${completion}%`}}/>
   </div>

   {taskError&&<p role="alert" style={{color:"#b33a3a"}}>{taskError}</p>}

   {showTaskForm&&
    <form className="dashboard-task-form" onSubmit={addTask}>
     <input
      autoFocus
      required
      maxLength={255}
      placeholder="What would you like to achieve?"
      value={taskTitle}
      onChange={e=>setTaskTitle(e.target.value)}
     />

     <button className="dark-btn" disabled={taskBusy||!taskTitle.trim()}>
      {taskBusy?"Saving...":"Add Task"}
     </button>

     <button className="secondary-btn" type="button"
      onClick={()=>{setShowTaskForm(false);setTaskTitle("")}}>
      Cancel
     </button>
    </form>
   }

   <div className="dashboard-task-list">
    <label>
     <input type="checkbox" checked={water>=8} disabled/>
     <span>Drink 8 glasses of water</span>
     <small>{water}/8</small>
    </label>

    <label>
     <input type="checkbox" checked={protein>=40} disabled/>
     <span>Eat 40g+ protein</span>
     <small>{protein}g logged</small>
    </label>

    {tasksLoading&&<p>Loading your tasks...</p>}

    {tasks.map(task=>
     <div className="dashboard-task-item" key={task.id}>
      <label>
       <input
        type="checkbox"
        checked={Boolean(Number(task.completed))}
        disabled={taskBusy}
        onChange={()=>toggleTask(task)}
       />

       <span style={{
        textDecoration:Number(task.completed)?"line-through":"none",
        opacity:Number(task.completed)?0.6:1
       }}>
        {task.title}
       </span>
      </label>

      <button className="danger-btn icon-only"
       aria-label={`Delete ${task.title}`}
       disabled={taskBusy}
       onClick={()=>deleteTask(task.id)}>
       <Trash2 size={17}/>
      </button>
     </div>
    )}
   </div>
  </section>

  <div className="dashboard-section-heading dashboard-section-row">
   <div>
    <span>MOVE WITH PURPOSE</span>
    <h2>Explore your next workout</h2>
    <p>Find a routine that works for you.</p>
   </div>
   <button className="dashboard-text-btn" onClick={()=>navigate("/workouts")}>
    All workouts <ChevronRight size={17}/>
   </button>
  </div>

  <div className="dashboard-recommendations">
   {recommendedWorkouts.map(w=>
    <article className="white-card dashboard-recommendation" key={w.id}>
     <img src={w.img} alt={w.name}/>
     <div>
      <span>{w.type}</span>
      <h3>{w.name}</h3>
      <p>{w.time} · {w.level}</p>
      <button className="dashboard-text-btn" onClick={()=>navigate("/workouts")}>
       Explore workouts <ChevronRight size={16}/>
      </button>
     </div>
    </article>
   )}
  </div>

  <div className="dashboard-section-heading dashboard-section-row">
   <div>
    <span>FUEL YOUR JOURNEY</span>
    <h2>Recommended for you</h2>
    <p>Meal ideas based on your fitness goal.</p>
   </div>

   <button className="dashboard-text-btn" onClick={()=>navigate("/nutrition")}>
    All meals <ChevronRight size={17}/>
   </button>
  </div>

  <div className="dashboard-recommendations">
   {recommendedMeals.map(m=>
    <article className="white-card dashboard-recommendation" key={m.id}>
     <img src={m.img} alt={m.name}/>
     <div>
      <span>{m.type}</span>
      <h3>{m.name}</h3>
      <p>{m.cal} calories · {m.protein}g protein</p>
      <button className="dashboard-text-btn" onClick={()=>navigate("/nutrition")}>
       Explore meals <ChevronRight size={16}/>
      </button>
     </div>
    </article>
   )}
  </div>

  <section className="dashboard-footer-banner">
   <span>A LITTLE REMINDER</span>
   <h2>Progress, not perfection.</h2>
   <p>Every healthy choice is a step forward. Keep showing up for yourself.</p>
  </section>

 </>
}


function Workouts(){
 const [filter,setFilter]=useState("All")
 const [level,setLevel]=useState("All")
 const [location,setLocation]=useState("All")
 const [search,setSearch]=useState("")
 const [selected,setSelected]=useState(null)
 const [items,setItems]=useState([])
 const [show,setShow]=useState(false)
 const [editing,setEditing]=useState(null)
 const [form,setForm]=useState({
  name:"",duration:30,category:"Strength",notes:""
 })
 const [error,setError]=useState("")
 const [busy,setBusy]=useState(false)
 const [loading,setLoading]=useState(true)

 const categories=[
  "Strength","Cardio","HIIT","Core","Mobility","Flexibility"
 ]

 async function load(){
  const data=await apiRequest("/workouts")
  setItems(data)
 }

 useEffect(()=>{
  let active=true

  apiRequest("/workouts")
   .then(data=>{if(active)setItems(data)})
   .catch(e=>{if(active)setError(e.message)})
   .finally(()=>{if(active)setLoading(false)})

  return ()=>{active=false}
 },[])

 useEffect(()=>{
  if(!selected)return

  const previous=document.body.style.overflow
  document.body.style.overflow="hidden"

  function escape(e){
   if(e.key==="Escape")setSelected(null)
  }

  window.addEventListener("keydown",escape)

  return ()=>{
   document.body.style.overflow=previous
   window.removeEventListener("keydown",escape)
  }
 },[selected])

 function openForm(w){
  setEditing(w?.id??null)

  setForm(w?{
   name:w.name,
   duration:w.duration,
   category:w.category,
   notes:w.notes||""
  }:{
   name:"",
   duration:30,
   category:"Strength",
   notes:""
  })

  setError("")
  setShow(true)
 }

 function customize(w){
  setSelected(null)
  openForm()

  setForm({
   name:w.name,
   duration:parseInt(w.time,10)||30,
   category:w.type,
   notes:(w.exercises||[]).map(e=>
    `${e.name}: ${e.sets} sets, ${e.reps}, rest ${e.rest}`
   ).join("\n")
  })

  window.scrollTo({top:0,behavior:"smooth"})
 }

 async function save(e){
  e.preventDefault()
  setBusy(true)
  setError("")

  try{
   await apiRequest(
    editing===null?"/workouts":`/workouts/${editing}`,
    editing===null?"POST":"PUT",
    {
     ...form,
     name:form.name.trim(),
     duration:Number(form.duration)
    }
   )

   setShow(false)
   await load()

  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 async function remove(id){
  if(!window.confirm("Delete this workout?"))return

  setBusy(true)
  setError("")

  try{
   await apiRequest(`/workouts/${id}`,"DELETE")
   await load()
  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 const cards=[
  ...seedWorkouts.map(w=>({
   ...w,
   key:`seed-${w.id}`,
   custom:false
  })),
  ...items.map(w=>({
   ...w,
   key:`db-${w.id}`,
   custom:true,
   type:w.category,
   time:`${w.duration} min`,
   level:"Custom",
   location:"Custom",
   img:seedWorkouts.find(x=>x.type===w.category)?.img
    ||seedWorkouts[0]?.img
  }))
 ]

 const shown=cards.filter(w=>
  (filter==="All"||w.type===filter)&&
  (level==="All"||w.level===level)&&
  (location==="All"||w.location===location)&&
  w.name.toLowerCase().includes(search.toLowerCase().trim())
 )

 return <>
  <Title
   tag="WORKOUTS"
   title="Build your strength."
   sub="Discover workouts that fit your lifestyle, fitness level and goals."
   right={
    <button
     className="dark-btn"
     disabled={busy||loading}
     onClick={()=>openForm()}
    >
     <Plus size={18}/> Add Workout
    </button>
   }
  />

  <div className="workout-overview">
   <div>
    <small>WORKOUT LIBRARY</small>
    <strong>{seedWorkouts.length}</strong>
    <span>Guided routines</span>
   </div>

   <div>
    <small>YOUR WORKOUTS</small>
    <strong>{items.length}</strong>
    <span>Saved workouts</span>
   </div>

   <div>
    <small>TRAIN YOUR WAY</small>
    <strong>Home & Gym</strong>
    <span>Find your perfect routine</span>
   </div>
  </div>

  <div className="nutrition-filters">

   <div className="workout-filter-row">

    <div className="meal-search">
     <Search size={18}/>
     <input
      aria-label="Search workouts"
      placeholder="Search workouts..."
      value={search}
      onChange={e=>setSearch(e.target.value)}
     />
    </div>

    <select
     aria-label="Difficulty level"
     value={level}
     onChange={e=>setLevel(e.target.value)}
    >
     <option value="All">All Fitness Levels</option>
     <option>Beginner</option>
     <option>Intermediate</option>
     <option>Advanced</option>
     <option>Custom</option>
    </select>

    <select
     aria-label="Workout location"
     value={location}
     onChange={e=>setLocation(e.target.value)}
    >
     <option value="All">All Locations</option>
     <option>Home</option>
     <option>Gym</option>
     <option>Custom</option>
    </select>

   </div>

   <div className="tabs meal-category-tabs">
    {["All",...categories].map(x=>
     <button
      key={x}
      className={filter===x?"active":""}
      onClick={()=>setFilter(x)}
     >
      {x}
     </button>
    )}
   </div>
  </div>

  {error&&
   <p role="alert" style={{color:"#b33a3a"}}>
    {error}
   </p>
  }

  {loading&&<p>Loading saved workouts...</p>}

  {show&&
   <form
    className="white-card workout-form"
    onSubmit={save}
    style={{
     padding:24,
     display:"grid",
     gap:12,
     marginBottom:24
    }}
   >
    <h2>
     {editing===null?"Add Workout":"Edit Workout"}
    </h2>

    <label>
     Workout name
     <input
      required
      value={form.name}
      onChange={e=>setForm({...form,name:e.target.value})}
     />
    </label>

    <label>
     Duration (minutes)
     <input
      required
      type="number"
      min="1"
      step="1"
      value={form.duration}
      onChange={e=>setForm({...form,duration:e.target.value})}
     />
    </label>

    <label>
     Category
     <select
      value={form.category}
      onChange={e=>setForm({...form,category:e.target.value})}
     >
      {categories.map(c=><option key={c}>{c}</option>)}
     </select>
    </label>

    <label>
     Notes and exercises
     <textarea
      rows={5}
      value={form.notes}
      onChange={e=>setForm({...form,notes:e.target.value})}
     />
    </label>

    <button
     className="dark-btn"
     disabled={busy||!form.name.trim()}
    >
     <Save size={17}/>
     {busy?"Saving...":"Save Workout"}
    </button>

    <button
     className="secondary-btn"
     type="button"
     disabled={busy}
     onClick={()=>setShow(false)}
    >
     Cancel
    </button>
   </form>
  }

  <p className="meal-count">
   Showing {shown.length} of {cards.length} workouts
  </p>

  {shown.length===0&&
   <div className="meal-empty">
    <h3>No workouts found</h3>
    <p>Try changing your filters.</p>
    <button onClick={()=>{
     setFilter("All")
     setLevel("All")
     setLocation("All")
     setSearch("")
    }}>
     Reset Filters
    </button>
   </div>
  }

  <div className="work-grid">
   {shown.map(w=>
    <article key={w.key} className="work-card">

     <div className="workout-image-wrap">
      <img
       src={w.img}
       alt={w.name}
       loading="lazy"
      />

      <span className="workout-location">
       {w.location}
      </span>
     </div>

     <div className="workout-content">
      <span>{w.type}</span>
      <h3>{w.name}</h3>

      <p>{w.time} • {w.level}</p>

      {!w.custom&&
       <p className="exercise-count">
        {w.exercises?.length||0} exercises
       </p>
      }

      {w.notes&&
       <p style={{whiteSpace:"pre-line"}}>
        {w.notes}
       </p>
      }

      <div className="work-actions">
       {w.custom?
        <>
         <button
          disabled={busy}
          onClick={()=>openForm(w)}
         >
          <Pencil size={16}/> Edit Workout
         </button>

         <button
          className="trash"
          aria-label="Delete workout"
          disabled={busy}
          onClick={()=>remove(w.id)}
         >
          <Trash2 size={17}/>
         </button>
        </>
        :
        <>
         <button
          className="view-workout-btn"
          onClick={()=>setSelected(w)}
         >
          <BookOpen size={16}/> View Workout
         </button>

         <button
          disabled={busy||loading}
          onClick={()=>customize(w)}
         >
          Customize <ChevronRight size={16}/>
         </button>
        </>
       }
      </div>
     </div>
    </article>
   )}
  </div>

  {selected&&
   <div
    className="recipe-overlay"
    onClick={()=>setSelected(null)}
   >
    <section
     className="recipe-modal workout-modal"
     role="dialog"
     aria-modal="true"
     aria-labelledby="workout-title"
     onClick={e=>e.stopPropagation()}
    >

     <button
      className="recipe-close"
      aria-label="Close workout"
      autoFocus
      onClick={()=>setSelected(null)}
     >
      <X size={22}/>
     </button>

     <div className="recipe-heading">
      <span>GLOWUP TRAINING</span>
      <h2 id="workout-title">{selected.name}</h2>
      <p>
       {selected.type} · {selected.location}
      </p>
     </div>

     <div className="recipe-details">
      <div>
       <small>DURATION</small>
       <b>{selected.time}</b>
      </div>

      <div>
       <small>LEVEL</small>
       <b>{selected.level}</b>
      </div>

      <div>
       <small>EXERCISES</small>
       <b>{selected.exercises?.length||0}</b>
      </div>
     </div>

     <div className="workout-tip">
      Start with a gentle warm-up. Use comfortable
      weights and focus on proper form.
     </div>

     <div className="recipe-section">
      <h3>Your Workout Routine</h3>

      {(selected.exercises||[]).map((ex,i)=>
       <div className="exercise-card" key={i}>

        <div className="exercise-heading">
         <b className="exercise-number">{i+1}</b>
         <h4>{ex.name}</h4>
         <input
          type="checkbox"
          aria-label={`Complete ${ex.name}`}
         />
        </div>

        <div className="exercise-stats">
         <div>
          <small>SETS</small>
          <strong>{ex.sets}</strong>
         </div>

         <div>
          <small>REPS / TIME</small>
          <strong>{ex.reps}</strong>
         </div>

         <div>
          <small>REST</small>
          <strong>{ex.rest}</strong>
         </div>
        </div>

        <p>{ex.instructions}</p>

       </div>
      )}
     </div>

     <div className="workout-tip">
      Finish with a gentle cool-down. Stop if you
      experience pain, dizziness or unusual discomfort.
     </div>

     <button
      className="recipe-add-btn"
      disabled={busy||loading}
      onClick={()=>customize(selected)}
     >
      Customize & Save Workout
     </button>

    </section>
   </div>
  }
 </>
}



function Nutrition({
 profile, logged, toggleMeal, mealBusy,
 water, addWater, waterBusy
}) {
 const [category, setCategory] = useState("All")
 const [diet, setDiet] = useState("All")
 const [showAll, setShowAll] = useState(false)
 const [selectedRecipe, setSelectedRecipe] = useState(null)
 const [mealSearch, setMealSearch] = useState("")

 const categories = [
  "All", "Breakfast", "Lunch", "Dinner", "Snack"
 ]

 const rec = meals.filter(m =>
  (showAll || m.goals.includes(profile.goal)) &&
  (category === "All" || m.type === category) &&
  (diet === "All" ||
   m.diet === diet ||
   (diet === "Vegetarian" && m.diet === "Vegan")) &&
  m.name.toLowerCase().includes(mealSearch.toLowerCase().trim())
 )

 let c = 0, p = 0

 logged.forEach(id => {
  const m = meals.find(x => String(x.id) === String(id))
  if (m) {
   c += m.cal
   p += m.protein
  }
 })

 useEffect(() => {
  if (!selectedRecipe) return

  function handleEscape(e) {
   if (e.key === "Escape") setSelectedRecipe(null)
  }

  const previousOverflow = document.body.style.overflow
  document.body.style.overflow = "hidden"
  window.addEventListener("keydown", handleEscape)

  return () => {
   document.body.style.overflow = previousOverflow
   window.removeEventListener("keydown", handleEscape)
  }
 }, [selectedRecipe])

 return <>
  <Title
   tag="NUTRITION"
   title="Fuel your progress."
   sub="Discover delicious meals and recipes that support your fitness journey."
  />

  <div className="nutrition-top">
   <div>
    <small>DAILY CALORIES</small>
    <strong>{c}</strong>
    <span>logged today</span>
   </div>

   <div>
    <small>PROTEIN</small>
    <strong>{p}g</strong>
    <span>logged today</span>
   </div>

   <div>
    <small>WATER</small>
    <strong>{water}/8</strong>
    <span>glasses today</span>
   </div>

   <button disabled={waterBusy} onClick={addWater}>
    <Droplets size={20}/> Add water
   </button>
  </div>

  <div className="section-head">
   <div>
    <span>EXPLORE YOUR NUTRITION</span>
    <h2>
     {showAll ? "Explore all meals" :
      `${goalName[profile.goal]} meals`}
    </h2>
    <p>Find something delicious to fuel your day.</p>
   </div>
  </div>

  <div className="nutrition-filters">

   <div className="tabs">
    <button
     className={!showAll ? "active" : ""}
     onClick={() => setShowAll(false)}
    >
     Recommended for You
    </button>

    <button
     className={showAll ? "active" : ""}
     onClick={() => setShowAll(true)}
    >
     All 30 Meals
    </button>
   </div>

   <div className="meal-filter-row">
    <div className="meal-search">
     <Search size={18}/>
     <input
      aria-label="Search meals"
      placeholder="Search meals..."
      value={mealSearch}
      onChange={e => setMealSearch(e.target.value)}
     />
    </div>

    <select
     aria-label="Dietary preference"
     value={diet}
     onChange={e => setDiet(e.target.value)}
    >
     <option value="All">All Dietary Preferences</option>
     <option value="Vegetarian">Vegetarian</option>
     <option value="Vegan">Vegan</option>
     <option value="Non-Vegetarian">Non-Vegetarian</option>
    </select>
   </div>

   <div className="tabs meal-category-tabs">
    {categories.map(item => (
     <button
      key={item}
      className={category === item ? "active" : ""}
      onClick={() => setCategory(item)}
     >
      {item}
     </button>
    ))}
   </div>
  </div>

  <p className="meal-count">
   Showing {rec.length} of {meals.length} meals
  </p>

  {rec.length === 0 && (
   <div className="meal-empty">
    <Apple size={36}/>
    <h3>No meals found</h3>
    <p>Try changing your search or filters.</p>
    <button onClick={() => {
     setCategory("All")
     setDiet("All")
     setMealSearch("")
     setShowAll(true)
    }}>
     Reset Filters
    </button>
   </div>
  )}

  <div className="meal-grid">
   {rec.map(m => (
    <article key={m.id} className="meal">

     <div className="meal-image-wrap">
      {m.img ? (
       <img
        src={m.img}
        alt={m.name}
        loading="lazy"
        onError={e => {
         e.currentTarget.style.display = "none"
        }}
       />
      ) : null}

      <div className="meal-image-placeholder">
       <Apple size={44}/>
       <small>GLOWUP KITCHEN</small>
      </div>

      <div className="meal-diet-badge">
       {m.diet}
      </div>
     </div>

     <div className="meal-content">
      <div className="meal-meta">
       <span>{m.type}</span>
       <small>{m.time}</small>
      </div>

      <h3>{m.name}</h3>

      <div className="macro">
       <b>{m.cal}<small>cal</small></b>
       <b>{m.protein}g<small>protein</small></b>
       <b>{m.carbs}g<small>carbs</small></b>
       <b>{m.fat}g<small>fat</small></b>
      </div>

      <div className="meal-buttons">
       <button
        className="recipe-btn"
        onClick={() => setSelectedRecipe(m)}
       >
        <BookOpen size={17}/> View Recipe
       </button>

       <button
        className={
         logged.includes(String(m.id)) ? "added" : ""
        }
        disabled={mealBusy}
        onClick={() => toggleMeal(m.id)}
       >
        {logged.includes(String(m.id))
         ? "✓ Added to Today"
         : "+ Add to Today"}
       </button>
      </div>
     </div>
    </article>
   ))}
  </div>

  <div className="note">
   Nutritional values are estimates per serving.
   Meal recommendations are general fitness-oriented
   examples, not individualized dietary advice.
  </div>

  {selectedRecipe && (
   <div
    className="recipe-overlay"
    onClick={() => setSelectedRecipe(null)}
   >
    <section
     className="recipe-modal"
     role="dialog"
     aria-modal="true"
     aria-labelledby="recipe-title"
     onClick={e => e.stopPropagation()}
    >
     <button
      className="recipe-close"
      aria-label="Close recipe"
      autoFocus
      onClick={() => setSelectedRecipe(null)}
     >
      <X size={22}/>
     </button>

     <div className="recipe-heading">
      <span>GLOWUP KITCHEN</span>
      <h2 id="recipe-title">{selectedRecipe.name}</h2>
      <p>
       {selectedRecipe.type} · {selectedRecipe.diet}
      </p>
     </div>

     <div className="recipe-details">
      <div>
       <small>PREPARATION</small>
       <b>{selectedRecipe.time}</b>
      </div>
      <div>
       <small>SERVINGS</small>
       <b>{selectedRecipe.servings}</b>
      </div>
      <div>
       <small>CALORIES</small>
       <b>{selectedRecipe.cal} kcal</b>
      </div>
     </div>

     <div className="macro">
      <b>{selectedRecipe.cal}<small>cal</small></b>
      <b>{selectedRecipe.protein}g<small>protein</small></b>
      <b>{selectedRecipe.carbs}g<small>carbs</small></b>
      <b>{selectedRecipe.fat}g<small>fat</small></b>
     </div>

     <div className="recipe-section">
      <h3>Ingredients</h3>

      <div className="ingredient-list">
       {selectedRecipe.ingredients.map((item, i) => (
        <label key={`${selectedRecipe.id}-${i}`}>
         <input type="checkbox"/>
         <span>{item}</span>
        </label>
       ))}
      </div>
     </div>

     <div className="recipe-section">
      <h3>Cooking Instructions</h3>

      {selectedRecipe.steps.map((step, i) => (
       <div className="recipe-step" key={i}>
        <b>{i + 1}</b>
        <p>{step}</p>
       </div>
      ))}
     </div>

     <button
      className="recipe-add-btn"
      disabled={mealBusy}
      onClick={() => toggleMeal(selectedRecipe.id)}
     >
      {logged.includes(String(selectedRecipe.id))
       ? "✓ Added to Today — Remove"
       : "+ Add Meal to Today"}
     </button>
    </section>
   </div>
  )}
 </>
}



function Progress({profile,water}){
 const [entries,setEntries]=useState([])
 const [weight,setWeight]=useState("")
 const [period,setPeriod]=useState("All Time")
 const [busy,setBusy]=useState(false)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState("")
 const [message,setMessage]=useState("")

 async function loadProgress(){
  const data=await apiRequest("/progress")
  setEntries(
   data.progress
    .map(e=>({...e,weight:Number(e.weight)}))
    .sort((a,b)=>Date.parse(a.log_date)-Date.parse(b.log_date)||a.id-b.id)
  )
 }

 useEffect(()=>{
  loadProgress()
   .catch(e=>setError(e.message))
   .finally(()=>setLoading(false))
 },[])

 async function saveWeight(e){
  e.preventDefault()
  const value=Number(weight)

  if(!Number.isFinite(value)||value<0.01||value>9999.99){
   setError("Please enter a valid weight.")
   return
  }

  setBusy(true)
  setError("")
  setMessage("")

  try{
   await apiRequest("/progress","POST",{weight:value})
   await loadProgress()
   setWeight("")
   setMessage("Weight recorded successfully!")
  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 async function removeEntry(id){
  if(!window.confirm("Delete this weight entry?"))return

  setBusy(true)
  setError("")
  setMessage("")

  try{
   await apiRequest(`/progress/${id}`,"DELETE")
   await loadProgress()
   setMessage("Entry deleted successfully!")
  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 function formatDate(value){
  const raw=String(value)
  const date=/^\d{4}-\d{2}-\d{2}$/.test(raw)
   ?new Date(raw+"T00:00:00")
   :new Date(raw)

  return Number.isNaN(date.getTime())?raw:
   date.toLocaleDateString("en-US",{
    month:"short",
    day:"numeric",
    year:"numeric"
   })
 }

 const latest=entries.at(-1)
 const first=entries[0]

 const change=latest&&first?
  latest.weight-first.weight:0

 const signedChange=
  `${change>0?"+":""}${change.toFixed(1)}`

 const glasses=Math.max(0,Number(water)||0)
 const hydration=Math.min(100,glasses/8*100)

 const cutoff=new Date()
 cutoff.setHours(0,0,0,0)
 cutoff.setDate(
  cutoff.getDate()-(period==="7 Days"?6:29)
 )

 const filtered=period==="All Time"?entries:
  entries.filter(e=>{
   const raw=String(e.log_date)
   const date=/^\d{4}-\d{2}-\d{2}$/.test(raw)
    ?new Date(raw+"T00:00:00")
    :new Date(raw)
   return date>=cutoff
  })

 const min=filtered.length?
  Math.min(...filtered.map(e=>e.weight))-2:0

 const max=filtered.length?
  Math.max(...filtered.map(e=>e.weight))+2:1

 const times=filtered.map(e=>Date.parse(e.log_date))
 const span=times.length?times.at(-1)-times[0]:0

 const points=filtered.map((e,i)=>({
  x:filtered.length===1?350:
   span?65+600*(times[i]-times[0])/span:
   65+600*i/(filtered.length-1),
  y:210-175*(e.weight-min)/(max-min)
 }))

 const line=points.map(p=>`${p.x},${p.y}`).join(" ")

 return <>
  <Title
   tag="PROGRESS"
   title="Track your journey."
   sub="Celebrate your consistency, build healthy habits and see how far you've come."
  />

  <div className="progress-overview">

   <div>
    <small>STARTING WEIGHT</small>
    <strong>{first?`${first.weight} lbs`:"—"}</strong>
    <span>Your first recorded weight</span>
   </div>

   <div>
    <small>CURRENT WEIGHT</small>
    <strong>{latest?`${latest.weight} lbs`:"—"}</strong>
    <span>Latest recorded weight</span>
   </div>

   <div>
    <small>TOTAL CHANGE</small>
    <strong>
     {entries.length>1?`${signedChange} lbs`:"—"}
    </strong>
    <span>Since your first entry</span>
   </div>

   <div>
    <small>CHECK-INS</small>
    <strong>{entries.length}</strong>
    <span>Weight entries recorded</span>
   </div>

  </div>

  <section className="white-card progress-log">

   <div className="progress-section-heading">
    <span>DAILY CHECK-IN</span>
    <h2>Log your weight</h2>
    <p>Record your weight to track changes over time.</p>
   </div>

   <form className="progress-weight-form" onSubmit={saveWeight}>

    <label>
     Weight (lbs)
     <input
      type="number"
      min="0.01"
      max="9999.99"
      step="0.01"
      required
      placeholder="Enter your weight"
      value={weight}
      onChange={e=>setWeight(e.target.value)}
     />
    </label>

    <button
     className="dark-btn"
     disabled={busy||loading}
     type="submit"
    >
     <Plus size={18}/>
     {busy?"Please wait...":"Save Weight"}
    </button>

   </form>

   {message&&
    <p role="status" className="progress-success">
     {message}
    </p>
   }

   {error&&
    <p role="alert" style={{color:"#b33a3a"}}>
     {error}
    </p>
   }

  </section>

  <div className="progress-new-grid">

   <section className="white-card progress-chart-card">

    <div className="progress-chart-heading">

     <div className="progress-section-heading">
      <span>YOUR TRENDS</span>
      <h2>Weight progress</h2>
      <p>Your recorded weight over time.</p>
     </div>

     <div className="progress-periods">
      {["7 Days","30 Days","All Time"].map(p=>
       <button
        key={p}
        className={period===p?"active":""}
        onClick={()=>setPeriod(p)}
       >
        {p}
       </button>
      )}
     </div>

    </div>

    {loading?
     <p>Loading your progress...</p>
     :filtered.length===0?
      <div className="progress-empty">
       <h3>No weight entries for this period</h3>
       <p>Log your weight or choose another date range.</p>
      </div>
     :
      <>

       <div className="progress-chart">

        <svg
         viewBox="0 0 700 260"
         role="img"
         aria-label="Recorded weight over time"
        >

         <defs>
          <linearGradient
           id="progressFill"
           x1="0"
           y1="0"
           x2="0"
           y2="1"
          >
           <stop offset="0%" stopColor="#a8c4ae" stopOpacity=".6"/>
           <stop offset="100%" stopColor="#a8c4ae" stopOpacity=".03"/>
          </linearGradient>
         </defs>

         {[0,1,2,3,4].map(i=>{
          const y=35+i*43.75
          const value=max-(max-min)*i/4

          return <g key={i}>
           <line
            x1="65"
            x2="665"
            y1={y}
            y2={y}
            stroke="#dce5db"
            strokeDasharray="5 5"
           />
           <text
            x="5"
            y={y+4}
            fontSize="12"
            fill="#748078"
           >
            {value.toFixed(1)}
           </text>
          </g>
         })}

         {points.length>1&&
          <polygon
           points={`${points[0].x},210 ${line} ${points.at(-1).x},210`}
           fill="url(#progressFill)"
          />
         }

         <polyline
          points={line}
          fill="none"
          stroke="#73977e"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
         />

         {points.map((p,i)=>
          <circle
           key={filtered[i].id}
           cx={p.x}
           cy={p.y}
           r="6"
           fill="#73977e"
           stroke="#fffdf8"
           strokeWidth="2"
          >
           <title>
            {formatDate(filtered[i].log_date)}:
            {" "}{filtered[i].weight} lbs
           </title>
          </circle>
         )}

         <text x="65" y="245" fontSize="12" fill="#748078">
          {formatDate(filtered[0].log_date)}
         </text>

         {filtered.length>1&&
          <text
           x="665"
           y="245"
           fontSize="12"
           textAnchor="end"
           fill="#748078"
          >
           {formatDate(filtered.at(-1).log_date)}
          </text>
         }

        </svg>

       </div>

       <div className="progress-chart-footer">
        <span>● Recorded weight (lbs)</span>
        <span>{filtered.length} check-ins</span>
       </div>

      </>
    }

   </section>

   <div className="progress-side">

    <section className="white-card progress-goal-card">

     <div className="progress-section-heading">
      <span>YOUR FOCUS</span>
      <h2>{goalName[profile.goal]||"Wellness"}</h2>
     </div>

     <div className="progress-goal-icon">
      <Target size={32}/>
     </div>

     <h3>Keep showing up.</h3>

     <p>
      Progress is more than a number.
      Focus on consistency, energy and healthy habits.
     </p>

    </section>

    <section className="white-card progress-water-card">

     <div className="progress-section-heading">
      <span>DAILY WELLNESS</span>
      <h2>Hydration</h2>
     </div>

     <div className="progress-water-value">
      <strong>{glasses}</strong>
      <span>/ 8 glasses</span>
     </div>

     <div className="progress-water-track">
      <div style={{width:`${hydration}%`}}/>
     </div>

     <div className="progress-water-glasses">
      {Array.from({length:8},(_,i)=>
       <div
        key={i}
        className={i<glasses?"filled":""}
       >
        <Droplets size={20}/>
       </div>
      )}
     </div>

     <p>
      {glasses>=8?
       "You've reached your daily hydration goal!":
       `${8-glasses} more glasses to reach your daily goal.`
      }
     </p>

    </section>

   </div>

  </div>

  <section className="white-card progress-history">

   <div className="progress-section-heading">
    <span>YOUR JOURNAL</span>
    <h2>Weight history</h2>
    <p>View and manage your recorded check-ins.</p>
   </div>

   {!loading&&entries.length===0&&
    <div className="progress-empty">
     <h3>Your journey starts here.</h3>
     <p>Save your first weight entry above.</p>
    </div>
   }

   {entries.length>0&&
    <div className="progress-table-wrap">

     <table className="progress-table">

      <thead>
       <tr>
        <th>Date</th>
        <th>Weight</th>
        <th>Change</th>
        <th>Action</th>
       </tr>
      </thead>

      <tbody>
       {[...entries].reverse().map((entry,i)=>{
        const previous=entries[entries.length-i-2]
        const difference=previous?
         entry.weight-previous.weight:0

        return <tr key={entry.id}>

         <td>{formatDate(entry.log_date)}</td>

         <td><strong>{entry.weight} lbs</strong></td>

         <td>
          {previous?
           `${difference>0?"+":""}${difference.toFixed(1)} lbs`
           :"First entry"
          }
         </td>

         <td>
          <button
           type="button"
           disabled={busy}
           onClick={()=>removeEntry(entry.id)}
           className="progress-delete"
           aria-label={`Delete entry for ${entry.log_date}`}
          >
           <Trash2 size={17}/>
          </button>
         </td>

        </tr>
       })}
      </tbody>

     </table>

    </div>
   }

  </section>

 </>
}



function Goals({profile,setProfile}){
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState("")
 const [message,setMessage]=useState("")

 const options=[
  {
   id:"fat_loss",
   name:"Fat Loss",
   icon:Flame,
   description:"Build sustainable habits and support healthy weight management.",
   features:["Balanced nutrition","Active lifestyle","Consistent habits"]
  },
  {
   id:"muscle_gain",
   name:"Muscle Gain",
   icon:Dumbbell,
   description:"Build strength and support muscle growth through training and nutrition.",
   features:["Strength training","Protein-focused meals","Recovery"]
  },
  {
   id:"maintenance",
   name:"Maintenance",
   icon:Scale,
   description:"Maintain a balanced lifestyle and focus on overall wellness.",
   features:["Balanced meals","Regular movement","Healthy routines"]
  }
 ]

 async function changeGoal(goal){
  if(goal===profile.goal)return

  setBusy(true)
  setError("")
  setMessage("")

  try{
   await setProfile({...profile,goal})
   setMessage("Fitness goal updated successfully!")
  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 return <>
  <Title
   tag="GOALS"
   title="Make it happen."
   sub="Set meaningful goals, build healthy habits and celebrate every milestone."
  />

  <div className="goals-overview">
   <div>
    <small>YOUR CURRENT FOCUS</small>
    <h2>{goalName[profile.goal]||"Wellness"}</h2>
    <p>Your nutrition recommendations adapt to your fitness goal.</p>
   </div>

   <div className="goals-overview-icon">
    <Target size={40}/>
   </div>
  </div>

  <div className="goals-section-heading">
   <span>YOUR FITNESS JOURNEY</span>
   <h2>Choose your primary goal</h2>
   <p>Select the goal that best fits your lifestyle.</p>
  </div>

  {message&&
   <p className="progress-success" role="status">
    {message}
   </p>
  }

  {error&&
   <p role="alert" style={{color:"#b33a3a"}}>
    {error}
   </p>
  }

  <div className="fitness-goal-grid">
   {options.map(g=>{
    const Icon=g.icon
    const selected=profile.goal===g.id

    return <button
     key={g.id}
     type="button"
     disabled={busy}
     aria-pressed={selected}
     className={`fitness-goal-card ${selected?"selected":""}`}
     onClick={()=>changeGoal(g.id)}
    >
     <div className="fitness-goal-top">
      <div className="fitness-goal-icon">
       <Icon size={28}/>
      </div>

      {selected&&
       <span className="current-goal-badge">
        <CheckCircle2 size={14}/> Active
       </span>
      }
     </div>

     <h2>{g.name}</h2>
     <p>{g.description}</p>

     <div className="fitness-goal-features">
      {g.features.map(feature=>
       <span key={feature}>
        <CheckCircle2 size={15}/> {feature}
       </span>
      )}
     </div>

     <div className="fitness-goal-select">
      {selected?"Current Goal":"Choose Goal"}
      {selected?
       <CheckCircle2 size={17}/>:
       <ChevronRight size={17}/>
      }
     </div>

    </button>
   })}
  </div>

  <PersonalGoals/>
 </>
}



function PersonalGoals(){
 const [goals,setGoals]=useState([])
 const [title,setTitle]=useState("")
 const [target,setTarget]=useState("")
 const [unit,setUnit]=useState("")
 const [drafts,setDrafts]=useState({})
 const [busy,setBusy]=useState(true)
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState("")
 const [message,setMessage]=useState("")
 const [showForm,setShowForm]=useState(false)
 const [filter,setFilter]=useState("All")

 const suggestions=[
  {title:"Complete 20 workouts",target:20,unit:"workouts"},
  {title:"Walk 50 miles",target:50,unit:"miles"},
  {title:"Practice mindfulness",target:100,unit:"minutes"},
  {title:"Stretch regularly",target:10,unit:"sessions"}
 ]

 async function load(){
  const data=await apiRequest("/goals")
  setGoals(data.goals)

  setDrafts(
   Object.fromEntries(
    data.goals.map(g=>[g.id,String(g.current_value)])
   )
  )
 }

 useEffect(()=>{
  load()
   .catch(e=>setError(e.message))
   .finally(()=>{
    setBusy(false)
    setLoading(false)
   })
 },[])

 async function run(action,success){
  setBusy(true)
  setError("")
  setMessage("")

  try{
   await action()
   await load()
   setMessage(success)
  }catch(e){
   setError(e.message)
  }finally{
   setBusy(false)
  }
 }

 function isCompleted(g){
  return Number(g.completed)===1
 }

 function getPercent(g){
  const targetValue=Number(g.target)
  if(targetValue<=0)return 0

  return Math.max(
   0,
   Math.min(
    100,
    Math.round(Number(g.current_value)/targetValue*100)
   )
  )
 }

 const completed=goals.filter(isCompleted).length
 const active=goals.length-completed

 const completion=goals.length?
  Math.round(completed/goals.length*100):0

 const shown=goals.filter(g=>
  filter==="All"||
  (filter==="In Progress"&&!isCompleted(g))||
  (filter==="Completed"&&isCompleted(g))
 )

 function chooseSuggestion(s){
  setTitle(s.title)
  setTarget(String(s.target))
  setUnit(s.unit)
  setShowForm(true)
  setError("")
  setMessage("")
 }

 function createGoal(e){
  e.preventDefault()

  if(!title.trim()){
   setError("Please enter a goal name.")
   return
  }

  run(async()=>{
   await apiRequest("/goals","POST",{
    title:title.trim(),
    target:Number(target),
    unit:unit.trim()
   })

   setTitle("")
   setTarget("")
   setUnit("")
   setShowForm(false)
   setFilter("All")

  },"Goal created successfully!")
 }

 function updateGoal(e,g){
  e.preventDefault()

  run(
   ()=>apiRequest(`/goals/${g.id}`,"PUT",{
    current_value:Number(drafts[g.id])
   }),
   "Goal updated successfully!"
  )
 }

 function deleteGoal(id){
  if(!window.confirm("Delete this goal?"))return

  run(
   ()=>apiRequest(`/goals/${id}`,"DELETE"),
   "Goal deleted successfully!"
  )
 }

 return <section className="personal-goals-section">

  <div className="personal-goals-heading">
   <div className="goals-section-heading">
    <span>BUILD YOUR HABITS</span>
    <h2>Personal goal tracker</h2>
    <p>Small steps lead to meaningful achievements.</p>
   </div>

   <button
    className="dark-btn"
    disabled={busy}
    onClick={()=>setShowForm(!showForm)}
   >
    <Plus size={18}/> Add Goal
   </button>
  </div>

  <div className="personal-goals-stats">

   <div className="white-card">
    <Target size={23}/>
    <small>TOTAL GOALS</small>
    <strong>{goals.length}</strong>
   </div>

   <div className="white-card">
    <Flame size={23}/>
    <small>IN PROGRESS</small>
    <strong>{active}</strong>
   </div>

   <div className="white-card">
    <CheckCircle2 size={23}/>
    <small>COMPLETED</small>
    <strong>{completed}</strong>
   </div>

   <div className="white-card">
    <BarChart3 size={23}/>
    <small>COMPLETION RATE</small>
    <strong>{completion}%</strong>
   </div>

  </div>

  <div className="white-card goals-completion-card">
   <div className="goals-completion-heading">
    <div>
     <h3>Your overall achievement</h3>
     <p>{completed} of {goals.length} goals completed</p>
    </div>
    <strong>{completion}%</strong>
   </div>

   <div className="goal-progress-track">
    <div style={{width:`${completion}%`}}/>
   </div>
  </div>

  <div className="white-card goal-suggestions">
   <h3>Need some inspiration?</h3>
   <p>Choose a suggested goal or create your own.</p>

   <div className="goal-suggestion-list">
    {suggestions.map(s=>
     <button
      key={s.title}
      disabled={busy}
      onClick={()=>chooseSuggestion(s)}
     >
      <Plus size={15}/> {s.title}
     </button>
    )}
   </div>
  </div>

  {showForm&&
   <form
    className="white-card goal-create-form"
    onSubmit={createGoal}
   >
    <h2>Create a personal goal</h2>
    <p>Make your goal specific and measurable.</p>

    <label>
     Goal name
     <input
      required
      maxLength={150}
      value={title}
      onChange={e=>setTitle(e.target.value)}
      placeholder="e.g. Complete 20 workouts"
     />
    </label>

    <div className="goal-form-row">

     <label>
      Target
      <input
       required
       type="number"
       min="0.01"
       max="99999999.99"
       step="0.01"
       value={target}
       onChange={e=>setTarget(e.target.value)}
       placeholder="20"
      />
     </label>

     <label>
      Unit
      <input
       maxLength={50}
       value={unit}
       onChange={e=>setUnit(e.target.value)}
       placeholder="workouts, miles, minutes"
      />
     </label>

    </div>

    <div className="goal-form-actions">

     <button
      className="dark-btn"
      disabled={busy||!title.trim()}
      type="submit"
     >
      <Plus size={17}/> Create Goal
     </button>

     <button
      className="secondary-btn"
      type="button"
      disabled={busy}
      onClick={()=>setShowForm(false)}
     >
      Cancel
     </button>

    </div>

   </form>
  }

  {error&&
   <p role="alert" style={{color:"#b33a3a"}}>
    {error}
   </p>
  }

  {message&&
   <p role="status" className="progress-success">
    {message}
   </p>
  }

  <div className="personal-goals-list-heading">
   <h2>My goals</h2>

   <div className="tabs meal-category-tabs">
    {["All","In Progress","Completed"].map(f=>
     <button
      key={f}
      className={filter===f?"active":""}
      onClick={()=>setFilter(f)}
     >
      {f}
     </button>
    )}
   </div>
  </div>

  {loading&&<p>Loading your goals...</p>}

  {!loading&&shown.length===0&&
   <div className="white-card goals-empty">
    <Target size={36}/>
    <h3>
     {goals.length===0?
      "Your goals start here":
      "No goals in this category"}
    </h3>
    <p>
     {goals.length===0?
      "Create your first personal goal and start tracking your progress.":
      "Choose another filter to view your goals."}
    </p>
   </div>
  }

  <div className="personal-goals-grid">

   {shown.map(g=>{
    const percent=getPercent(g)
    const done=isCompleted(g)

    return <article
     key={g.id}
     className={`white-card personal-goal-card ${done?"completed":""}`}
    >

     <div className="personal-goal-card-top">

      <div className="fitness-goal-icon">
       {done?
        <CheckCircle2 size={25}/>:
        <Target size={25}/>
       }
      </div>

      <span className={`goal-status ${done?"done":""}`}>
       {done?"Completed":"In Progress"}
      </span>

     </div>

     <h3>{g.title}</h3>

     <div className="personal-goal-numbers">
      <strong>
       {Number(g.current_value)}
       <span> / {Number(g.target)} {g.unit}</span>
      </strong>

      <b>{percent}%</b>
     </div>

     <div className="goal-progress-track">
      <div style={{width:`${percent}%`}}/>
     </div>

     <form
      className="goal-update-form"
      onSubmit={e=>updateGoal(e,g)}
     >

      <label>
       Current progress
       <input
        required
        type="number"
        min="0"
        max="99999999.99"
        step="0.01"
        value={drafts[g.id]??""}
        onChange={e=>setDrafts(d=>({
         ...d,
         [g.id]:e.target.value
        }))}
       />
      </label>

      <div className="goal-update-actions">

       <button
        type="submit"
        className="dark-btn"
        disabled={busy}
       >
        <Save size={16}/> Update
       </button>

       <button
        type="button"
        className="progress-delete"
        disabled={busy}
        aria-label={`Delete ${g.title}`}
        onClick={()=>deleteGoal(g.id)}
       >
        <Trash2 size={17}/>
       </button>

      </div>

     </form>

    </article>
   })}

  </div>

 </section>
}



function Resources(){
 const [selected,setSelected]=useState(null)
 const [filter,setFilter]=useState("All")
 const [search,setSearch]=useState("")

 const categories=["All","Training","Nutrition","Recovery","Wellness"]

 const resources=[
  {
   category:"Training",
   title:"Progressive Overload",
   description:"Build strength by gradually increasing your training challenge.",
   time:"3 min",
   icon:Dumbbell,
   content:[
    "Progressive overload means gradually increasing the difficulty of your workouts as your strength improves.",
    "Start with comfortable weights and focus on proper form.",
    "Increase your weights, repetitions or sets gradually.",
    "Track your workouts to monitor improvements.",
    "Allow enough recovery time between training sessions."
   ]
  },
  {
   category:"Training",
   title:"Getting Started with Fitness",
   description:"Build confidence and create a beginner-friendly workout routine.",
   time:"4 min",
   icon:Target,
   content:[
    "Start with activities you enjoy and can repeat consistently.",
    "Begin with short workouts and gradually increase their duration.",
    "Include a combination of strength training and cardiovascular activity.",
    "Warm up before exercising and cool down afterward.",
    "Give yourself time to learn proper technique."
   ]
  },
  {
   category:"Training",
   title:"Strength vs. Cardio",
   description:"Understand the benefits of different types of exercise.",
   time:"4 min",
   icon:Flame,
   content:[
    "Strength training helps improve muscular strength and supports bone health.",
    "Cardiovascular exercise supports heart health and endurance.",
    "Walking, cycling and swimming are examples of cardio activities.",
    "Combine both types of exercise in your weekly routine.",
    "Choose an intensity appropriate for your fitness level."
   ]
  },
  {
   category:"Nutrition",
   title:"Protein Basics",
   description:"Understand how protein supports training and recovery.",
   time:"3 min",
   icon:Apple,
   content:[
    "Protein supports muscle repair, recovery and growth.",
    "Include protein-rich foods such as eggs, chicken, tofu, beans and Greek yogurt.",
    "Spread your protein intake throughout the day.",
    "Maintain a balanced diet with carbohydrates, healthy fats and vegetables.",
    "Individual protein needs vary depending on activity and health."
   ]
  },
  {
   category:"Nutrition",
   title:"Building a Balanced Plate",
   description:"Create satisfying meals with a variety of nutrients.",
   time:"4 min",
   icon:Apple,
   content:[
    "Include a variety of vegetables and fruits in your meals.",
    "Choose protein sources such as beans, fish, tofu or lean meats.",
    "Include whole grains and other carbohydrate sources for energy.",
    "Add healthy fats from foods such as nuts, seeds and olive oil.",
    "Choose portions that support your individual needs."
   ]
  },
  {
   category:"Nutrition",
   title:"Meal Prep Made Simple",
   description:"Save time and make balanced eating more convenient.",
   time:"5 min",
   icon:BookOpen,
   content:[
    "Choose a few simple meals before shopping for groceries.",
    "Prepare ingredients such as vegetables, grains and proteins in advance.",
    "Store prepared meals in clean, airtight containers.",
    "Refrigerate perishable foods within two hours.",
    "Use the GlowUp Nutrition library to discover new recipes."
   ]
  },
  {
   category:"Recovery",
   title:"Rest & Recovery",
   description:"Give your body the time it needs to recover.",
   time:"3 min",
   icon:CheckCircle2,
   content:[
    "Recovery allows your body to repair itself after exercise.",
    "Include rest days and light movement in your routine.",
    "Eat balanced meals and stay hydrated.",
    "Avoid pushing through sharp or persistent pain.",
    "Adjust your workout intensity when you feel unusually fatigued."
   ]
  },
  {
   category:"Recovery",
   title:"Sleep for Better Performance",
   description:"Discover how quality sleep supports your wellness.",
   time:"4 min",
   icon:Flame,
   content:[
    "Most adults need at least seven hours of sleep each night.",
    "Try to maintain a consistent bedtime and wake-up time.",
    "Keep your bedroom comfortable, quiet and dark.",
    "Avoid caffeine close to bedtime.",
    "Create a relaxing routine before going to sleep."
   ]
  },
  {
   category:"Recovery",
   title:"Stretching & Mobility",
   description:"Improve comfortable movement and reduce stiffness.",
   time:"4 min",
   icon:Dumbbell,
   content:[
    "Begin with gentle movement to warm up your muscles.",
    "Use controlled movements through a comfortable range of motion.",
    "Avoid forcing stretches or bouncing aggressively.",
    "Include mobility exercises in your weekly routine.",
    "Stop if a movement causes sharp pain."
   ]
  },
  {
   category:"Wellness",
   title:"Consistency First",
   description:"Build sustainable habits instead of chasing perfection.",
   time:"3 min",
   icon:Target,
   content:[
    "Small daily actions can lead to meaningful long-term progress.",
    "Set realistic and achievable goals.",
    "Use your daily checklist to stay organized.",
    "Track your progress instead of comparing yourself to others.",
    "Focus on sustainable habits rather than perfection."
   ]
  },
  {
   category:"Wellness",
   title:"Everyday Hydration",
   description:"Make staying hydrated a natural part of your day.",
   time:"3 min",
   icon:Droplets,
   content:[
    "Drink water regularly throughout the day.",
    "Keep a reusable water bottle nearby.",
    "Drink additional fluids when exercising or spending time in hot weather.",
    "Water-rich foods can also contribute to hydration.",
    "Hydration needs vary between individuals."
   ]
  },
  {
   category:"Wellness",
   title:"Managing Everyday Stress",
   description:"Create space for mindfulness and mental well-being.",
   time:"4 min",
   icon:CheckCircle2,
   content:[
    "Take short breaks during busy days.",
    "Practice comfortable, slow breathing or mindfulness.",
    "Spend time outdoors or enjoy gentle physical activity.",
    "Make time for hobbies and supportive relationships.",
    "Seek professional support if stress becomes difficult to manage."
   ]
  }
 ]

 const shown=resources.filter(r=>{
  const matchesCategory=filter==="All"||r.category===filter

  const matchesSearch=
   `${r.title} ${r.description} ${r.category} ${r.content.join(" ")}`
    .toLowerCase()
    .includes(search.trim().toLowerCase())

  return matchesCategory&&matchesSearch
 })

 useEffect(()=>{
  if(!selected)return

  const previous=document.body.style.overflow
  document.body.style.overflow="hidden"

  function handleKey(e){
   if(e.key==="Escape")setSelected(null)
  }

  window.addEventListener("keydown",handleKey)

  return ()=>{
   document.body.style.overflow=previous
   window.removeEventListener("keydown",handleKey)
  }
 },[selected])

 return <>
  <Title
   tag="RESOURCES"
   title="Learn. Grow. Glow."
   sub="Practical knowledge to support a healthier, stronger and more balanced lifestyle."
  />

  <section className="wellness-hero">
   <div>
    <small>THE GLOWUP WELLNESS LIBRARY</small>
    <h2>Knowledge is part of your progress.</h2>
    <p>
     Explore simple guides on fitness, nutrition,
     recovery and everyday wellness.
    </p>
    <div className="wellness-hero-details">
     <span><BookOpen size={17}/> 12 wellness guides</span>
     <span><CheckCircle2 size={17}/> 4 learning categories</span>
    </div>
   </div>

   <div className="wellness-hero-icon">
    <BookOpen size={54}/>
   </div>
  </section>

  <div className="wellness-heading">
   <span>EXPLORE & LEARN</span>
   <h2>Find your next read</h2>
   <p>Small lessons for meaningful lifestyle changes.</p>
  </div>

  <section className="white-card wellness-filters">

   <div className="wellness-search">
    <Search size={19}/>
    <input
     aria-label="Search wellness guides"
     placeholder="Search guides, topics or healthy habits..."
     value={search}
     onChange={e=>setSearch(e.target.value)}
    />

    {search&&
     <button
      aria-label="Clear search"
      onClick={()=>setSearch("")}
     >
      <X size={18}/>
     </button>
    }
   </div>

   <div className="tabs wellness-tabs">
    {categories.map(c=>
     <button
      key={c}
      className={filter===c?"active":""}
      onClick={()=>setFilter(c)}
     >
      {c}
     </button>
    )}
   </div>

  </section>

  <p className="wellness-count">
   Showing {shown.length} of {resources.length} guides
  </p>

  <div className="wellness-grid">

   {shown.map(r=>{
    const Icon=r.icon

    return <article
     key={r.title}
     className="white-card wellness-card"
    >

     <div className="wellness-card-top">

      <div className={`wellness-icon ${r.category.toLowerCase()}`}>
       <Icon size={27}/>
      </div>

      <span className="wellness-time">
       {r.time} read
      </span>

     </div>

     <span className="wellness-category">
      {r.category}
     </span>

     <h2>{r.title}</h2>
     <p>{r.description}</p>

     <button
      className="wellness-read"
      onClick={()=>setSelected(r)}
     >
      <BookOpen size={17}/>
      Read Guide
      <ChevronRight size={17}/>
     </button>

    </article>
   })}

  </div>

  {!shown.length&&
   <div className="white-card wellness-empty">
    <Search size={36}/>
    <h3>No guides found</h3>
    <p>Try another search or select a different category.</p>
    <button
     className="dark-btn"
     onClick={()=>{
      setSearch("")
      setFilter("All")
     }}
    >
     Clear Filters
    </button>
   </div>
  }

  <div className="wellness-disclaimer">
   <BookOpen size={20}/>
   <p>
    GlowUp resources are for general educational purposes.
    They are not a substitute for personalized medical,
    nutrition or fitness advice.
   </p>
  </div>

  {selected&&
   <div
    className="wellness-modal-overlay"
    onClick={()=>setSelected(null)}
   >

    <div
     className="wellness-modal"
     role="dialog"
     aria-modal="true"
     aria-label={selected.title}
     onClick={e=>e.stopPropagation()}
    >

     <button
      autoFocus
      className="wellness-close"
      aria-label="Close guide"
      onClick={()=>setSelected(null)}
     >
      <X size={23}/>
     </button>

     <span className="wellness-modal-label">
      GLOWUP WELLNESS LIBRARY
     </span>

     <h1>{selected.title}</h1>

     <p className="wellness-modal-sub">
      {selected.description}
     </p>

     <div className="wellness-modal-meta">
      <div>
       <small>CATEGORY</small>
       <strong>{selected.category}</strong>
      </div>

      <div>
       <small>READING TIME</small>
       <strong>{selected.time}</strong>
      </div>

      <div>
       <small>KEY TAKEAWAYS</small>
       <strong>{selected.content.length}</strong>
      </div>
     </div>

     <h2>What you should know</h2>

     <div className="wellness-lesson-list">

      {selected.content.map((paragraph,i)=>
       <div key={i} className="wellness-lesson">
        <span>{i+1}</span>
        <p>{paragraph}</p>
       </div>
      )}

     </div>

     <div className="wellness-reminder">
      <CheckCircle2 size={22}/>
      <div>
       <strong>Remember</strong>
       <p>
        Progress takes time. Focus on small,
        sustainable changes that work for you.
       </p>
      </div>
     </div>

     <button
      className="dark-btn wellness-finish"
      onClick={()=>setSelected(null)}
     >
      <CheckCircle2 size={18}/> Finish Reading
     </button>

    </div>
   </div>
  }
 </>
}

function SettingsPage({user,profile,onSave,onLogout}){
 const [p,setP]=useState({...profile})
 const [message,setMessage]=useState("")
 const [error,setError]=useState("")
 const [busy,setBusy]=useState(false)

 const changed=Object.keys(p).some(
  key=>String(p[key]??"")!==String(profile[key]??"")
 )

 function update(field,value){
  setP(prev=>({...prev,[field]:value}))
  setMessage("")
  setError("")
 }

 function reset(){
  setP({...profile})
  setMessage("")
  setError("")
 }

 async function save(e){
  e.preventDefault()

  if(!p.name?.trim()){
   setError("Please enter your name.")
   return
  }

  setBusy(true)
  setError("")
  setMessage("")

  try{
   await onSave({...p,name:p.name.trim()})
   setP(prev=>({...prev,name:prev.name.trim()}))
   setMessage("Profile updated successfully!")
  }catch(e){
   setError(e.message||"Unable to save your profile.")
  }finally{
   setBusy(false)
  }
 }

 return <>
  <Title
   tag="SETTINGS"
   title="Make it yours."
   sub="Manage your account, personalize your experience and make GlowUp work for you."
  />

  <section className="settings-hero">
   <div className="settings-avatar">
    {profile.name?.[0]?.toUpperCase()||"U"}
   </div>

   <div className="settings-hero-info">
    <span>YOUR GLOWUP PROFILE</span>
    <h2>{profile.name}</h2>
    <p>{user.email}</p>

    <div className="settings-badges">
     <span><Target size={15}/> {goalName[profile.goal]}</span>
     <span><CheckCircle2 size={15}/> GlowUp Member</span>
    </div>
   </div>

   <div className="settings-hero-icon">
    <Settings size={42}/>
   </div>
  </section>

  <form className="settings-form" onSubmit={save}>

   <section className="white-card settings-section">
    <div className="settings-section-heading">
     <div className="settings-section-icon">
      <Pencil size={22}/>
     </div>
     <div>
      <h2>Personal information</h2>
      <p>Manage your personal and account details.</p>
     </div>
    </div>

    <div className="settings-fields">
     <label>
      Full name
      <input
       required
       value={p.name??""}
       onChange={e=>update("name",e.target.value)}
       placeholder="Your full name"
      />
     </label>

     <label>
      Email address
      <input
       type="email"
       value={user.email}
       readOnly
       className="settings-readonly"
      />
      <small>Your account email cannot be changed here.</small>
     </label>
    </div>
   </section>

   <section className="white-card settings-section">
    <div className="settings-section-heading">
     <div className="settings-section-icon">
      <Scale size={22}/>
     </div>
     <div>
      <h2>Body measurements</h2>
      <p>Keep your profile information up to date.</p>
     </div>
    </div>

    <div className="settings-fields settings-three">
     <label>
      Age
      <input
       type="number"
       min="1"
       max="120"
       value={p.age??""}
       onChange={e=>update("age",e.target.value)}
       placeholder="Age"
      />
     </label>

     <label>
      Height
      <input
       value={p.height??""}
       onChange={e=>update("height",e.target.value)}
       placeholder="Your height"
      />
     </label>

     <label>
      Weight (lbs)
      <input
       type="number"
       min="1"
       step="0.1"
       value={p.weight??""}
       onChange={e=>update("weight",e.target.value)}
       placeholder="Weight"
      />
     </label>
    </div>

    <div className="settings-note">
     <Scale size={18}/>
     Use the Progress page to record and track your weight history.
    </div>
   </section>

   <section className="white-card settings-section">
    <div className="settings-section-heading">
     <div className="settings-section-icon">
      <Target size={22}/>
     </div>
     <div>
      <h2>Fitness preferences</h2>
      <p>Personalize your wellness journey.</p>
     </div>
    </div>

    <div className="settings-fields">
     <label>
      Primary fitness goal
      <select
       value={p.goal}
       onChange={e=>update("goal",e.target.value)}
      >
       <option value="fat_loss">Fat Loss</option>
       <option value="muscle_gain">Muscle Gain</option>
       <option value="maintenance">Maintenance</option>
      </select>
      <small>Helps personalize your meal recommendations.</small>
     </label>

     <label>
      Activity level
      <select
       value={p.activity}
       onChange={e=>update("activity",e.target.value)}
      >
       <option value="Lightly Active">Lightly Active</option>
       <option value="Moderately Active">Moderately Active</option>
       <option value="Very Active">Very Active</option>
      </select>
     </label>
    </div>
   </section>

   {message&&
    <div className="settings-success" role="status">
     <CheckCircle2 size={20}/> {message}
    </div>
   }

   {error&&
    <div className="settings-error" role="alert">
     {error}
    </div>
   }

   <div className="settings-save-bar">
    <div>
     <h3>{changed?"Unsaved changes":"You're all set"}</h3>
     <p>{changed?"Save your changes to update your profile.":"Your profile is up to date."}</p>
    </div>

    <div className="settings-save-actions">
     <button
      type="button"
      className="secondary-btn"
      disabled={busy||!changed}
      onClick={reset}
     >
      Discard Changes
     </button>

     <button
      type="submit"
      className="dark-btn"
      disabled={busy||!changed}
     >
      <Save size={17}/>
      {busy?"Saving...":"Save Changes"}
     </button>
    </div>
   </div>
  </form>

  <section className="white-card settings-section settings-account">
   <div className="settings-section-heading">
    <div className="settings-section-icon">
     <LogOut size={22}/>
    </div>
    <div>
     <h2>Account management</h2>
     <p>Manage your GlowUp session.</p>
    </div>
   </div>

   <div className="settings-logout-row">
    <div>
     <h3>Sign out</h3>
     <p>Securely log out of your GlowUp account.</p>
    </div>

    <button
     type="button"
     className="settings-logout-btn"
     disabled={busy}
     onClick={onLogout}
    >
     <LogOut size={17}/> Log Out
    </button>
   </div>
  </section>

  <div className="settings-footer">
   <strong>GlowUp</strong>
   <p>Small steps. Stronger you.</p>
  </div>
 </>
}