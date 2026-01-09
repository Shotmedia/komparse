import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { LayoutShell } from "@/components/layout-shell";
import NotFound from "@/pages/not-found";

// Pages
import Landing from "@/pages/landing";
import AuthPage from "@/pages/auth";
import Feed from "@/pages/feed";
import CreatePost from "@/pages/create-post";
import ContentDetail from "@/pages/content-detail";
import MessagesPage from "@/pages/messages";
import ProfilePage from "@/pages/profile";
import AdminPage from "@/pages/admin";

function Router() {
  return (
    <LayoutShell>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/feed" component={Feed} />
        <Route path="/create" component={CreatePost} />
        <Route path="/content/:id" component={ContentDetail} />
        <Route path="/messages" component={MessagesPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/admin" component={AdminPage} />
        <Route path="/applications" component={() => <div className="p-8 text-center text-muted-foreground">Applications feature coming soon (Backend endpoint ready)</div>} />
        <Route component={NotFound} />
      </Switch>
    </LayoutShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
        <Router />
        <Toaster />
    </QueryClientProvider>
  );
}

export default App;
