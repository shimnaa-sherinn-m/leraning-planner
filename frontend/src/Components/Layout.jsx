import Navbar from "./Navbar";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans pb-20 selection:bg-violet-200 relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50rem] h-[50rem] bg-teal-400/10 blur-[120px] rounded-full mix-blend-multiply"></div>
        <div className="absolute top-[20%] right-[-10%] w-[40rem] h-[40rem] bg-violet-400/10 blur-[120px] rounded-full mix-blend-multiply"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[45rem] h-[45rem] bg-peach-400/10 blur-[120px] rounded-full mix-blend-multiply"></div>
      </div>

      <div className="relative z-10">
        
        <Navbar />

       
        <div className="max-w-7xl mx-auto px-6 relative">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Layout;