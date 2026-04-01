import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/landing/Hero";
import { AuditForm } from "@/components/landing/AuditForm";

export default function LandingPage() {
  return (
    <>
      <Header />
      
      {/* Container providing the aesthetic padding and limits */}
      <main className="flex flex-col items-center justify-center min-h-[90vh] px-4 w-full relative overflow-hidden">
        
        {/* Soft background glow accents to replicate screenshot aura */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/10 rounded-full blur-[120px] -z-10 animate-pulse duration-1000" />
        
        <Hero />
        
        <div className="w-full mt-10 relative z-10">
          <AuditForm />
        </div>

      </main>
    </>
  );
}
