import { Sidebar } from './_components/Sidebar';
import { Header } from './_components/Header';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{display:'flex', height:'100vh', overflow:'hidden'}}>
      <Sidebar />
      <div style={{flex:1, display:'flex', flexDirection:'column', overflow:'hidden'}}>
        <Header />
        <main style={{flex:1, overflowY:'auto', padding:'24px', backgroundColor:'#f3f4f6'}}>
          {children}
        </main>
      </div>
    </div>
  );
}