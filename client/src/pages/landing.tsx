import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star, Users, Video } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 -left-20 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Nav */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary" />
          <span className="font-display font-bold text-xl tracking-tight">CastingApp</span>
        </div>
        <div className="flex gap-4">
          <Link href="/auth">
            <Button variant="ghost" className="text-foreground hover:text-primary">Log in</Button>
          </Link>
          <Link href="/auth?tab=register">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Sign Up</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="container mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-12 relative z-10">
        <div className="flex-1 space-y-8 text-center md:text-left">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-display font-extrabold leading-tight"
          >
            Finde <span className="text-gradient">Darsteller</span> <br /> für dein Projekt.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground max-w-lg mx-auto md:mx-0"
          >
            Die moderne Plattform für Castings, Komparsen und Talente. Verbinde dich mit Kreativen und Produktionsfirmen.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
          >
            <Link href="/auth?role=talent&tab=register">
              <Button size="lg" className="h-14 px-8 text-lg rounded-2xl bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/25 transition-all">
                I am a Talent
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/auth?role=client&tab=register">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-2xl border-white/10 hover:bg-white/5 backdrop-blur-sm">
                I am a Producer
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Abstract 3D/Image Placeholder */}
        <div className="flex-1 relative">
           {/* Unsplash abstract casting/film image */}
           {/* abstract vibrant studio lights */}
           <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-square max-w-md mx-auto transform rotate-3 hover:rotate-0 transition-transform duration-500">
             <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
             <img 
               src="https://pixabay.com/get/gedead24dc395a570a7c53a347b2c08d8bdf7b004566e75185f400fd3c266c2f390b8bdd723462deea60ae7a476f74c64184f7edd945d62f008858791fd0ff0e8_1280.jpg" 
               alt="Studio Lights" 
               className="w-full h-full object-cover"
             />
             <div className="absolute bottom-8 left-8 right-8 z-20 space-y-3">
               <div className="glass p-4 rounded-xl flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">New Casting</p>
                    <p className="text-xs text-muted-foreground">Feature Film, Berlin</p>
                  </div>
               </div>
               <div className="glass p-4 rounded-xl flex items-center gap-4 translate-x-4">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Application Received</p>
                    <p className="text-xs text-muted-foreground">Sarah applied for "Extra"</p>
                  </div>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
