import { useContents, useModerateContent } from "@/hooks/use-content";
import { useUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2, Check, X, Eye } from "lucide-react";
import { Link } from "wouter";

export default function AdminPage() {
  const { data: user } = useUser();
  const { data: contents, isLoading } = useContents(); // Fetch all (admin sees all usually)
  const { mutate: moderate } = useModerateContent();

  if (!user || user.role !== 'staff') {
    return <div className="p-10 text-center">Access Denied</div>;
  }

  const pending = contents?.filter(c => c.status === 'pending_review') || [];
  const approved = contents?.filter(c => c.status === 'approved') || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Moderation Dashboard</h1>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">Pending Review ({pending.length})</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-4">
          {pending.length === 0 && <p className="text-muted-foreground">No pending items.</p>}
          {pending.map(item => (
            <Card key={item.id} className="p-4 flex items-center justify-between glass-card">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline">{item.type}</Badge>
                  <span className="text-sm text-muted-foreground">by {item.owner.email}</span>
                </div>
                <h3 className="font-bold">{item.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">{item.body}</p>
              </div>
              
              <div className="flex items-center gap-2 ml-4">
                <Link href={`/content/${item.id}`} target="_blank">
                  <Button size="icon" variant="ghost"><Eye className="w-4 h-4" /></Button>
                </Link>
                <Button 
                  size="sm" 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => moderate({ id: item.id, status: 'approved' })}
                >
                  <Check className="w-4 h-4 mr-1" /> Approve
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => moderate({ id: item.id, status: 'rejected' })}
                >
                  <X className="w-4 h-4 mr-1" /> Reject
                </Button>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="approved">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
             {approved.map(item => (
                <div key={item.id} className="p-4 border border-white/10 rounded-lg">
                  <h3 className="font-bold">{item.title}</h3>
                  <Badge className="mt-2 bg-green-500/20 text-green-400 border-0">Live</Badge>
                </div>
             ))}
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
