import React from "react";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function Header() {
  return (
    <header className="fixed top-0 w-full z-50 px-6 py-6 flex items-center justify-between">
      {/* Fake logo placeholder based on screenshot "kreative & CO" text */}
      <div className="flex items-baseline font-bold tracking-tight">
        <span className="text-3xl text-primary leading-none">kreative</span>
        <span className="text-sm text-foreground ml-1 self-end font-semibold">& CO</span>
      </div>

      {/* Pill shaped Navigation */}
      <nav className="hidden md:flex items-center gap-8 bg-white/80 backdrop-blur-md border border-border/50 shadow-sm rounded-full px-10 py-3.5 text-sm font-medium">
        <Link href="/" className="text-primary font-semibold">Home</Link>
        <a href="#" className="text-foreground/80 hover:text-foreground transition-colors">About us</a>
        <a href="#" className="text-foreground/80 hover:text-foreground transition-colors">Services</a>
        <a href="#" className="text-foreground/80 hover:text-foreground transition-colors">Case studies</a>
        <a href="#" className="text-foreground/80 hover:text-foreground transition-colors">Careers</a>
      </nav>

      {/* Contact us Button */}
      <button className="hidden sm:flex items-center gap-2 bg-white border border-secondary shadow-sm px-6 py-2.5 rounded-full text-primary font-medium text-sm hover:shadow-md transition-shadow">
        Contact Us
        <ChevronRight size={16} />
      </button>

      {/* Mobile nav placeholder */}
      <button className="md:hidden p-2 text-primary">Menu</button>
    </header>
  );
}
