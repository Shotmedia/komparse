import { Link, useLocation } from "wouter";
import { useUser, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Search, 
  PlusSquare, 
  MessageSquare, 
  User, 
  LogOut,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const { data: user } = useUser();
  const [location] = useLocation();
  const { mutate: logout } = useLogout();

  // Hide nav on landing and auth pages
  const isAuthPage = location === "/" || location.startsWith("/auth");

  if (isAuthPage) return <>{children}</>;

  const navItems = [
    { href: "/feed", icon: Search, label: "Explore" },
    { href: "/applications", icon: Home, label: "Jobs" }, // Applications/My Jobs
    { href: "/create", icon: PlusSquare, label: "Post", hide: user?.role === 'staff' },
    { href: "/messages", icon: MessageSquare, label: "Chat" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  if (user?.role === "staff") {
    navItems.push({ href: "/admin", icon: ShieldCheck, label: "Admin", hide: false });
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Desktop Top Nav */}
      <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <Link href="/feed" className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary" />
          <span className="font-display font-bold text-xl tracking-tight">CastingApp</span>
        </Link>
        
        <nav className="flex items-center gap-6">
          {navItems.filter(i => !i.hide).map(item => (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
              location === item.href ? "text-primary" : "text-muted-foreground"
            )}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {user?.role === 'client' ? user.clientProfile?.companyName : user?.firstName}
          </span>
          <Button variant="ghost" size="sm" onClick={() => logout()}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 mb-20 md:mb-0 max-w-5xl">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-white/5 bg-background/90 backdrop-blur-xl pb-safe z-50">
        <nav className="flex justify-around items-center h-16">
           {navItems.filter(i => !i.hide).map(item => (
            <Link key={item.href} href={item.href} className={cn(
              "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
              location === item.href ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              <item.icon className={cn("w-6 h-6", location === item.href && "fill-current/20")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
