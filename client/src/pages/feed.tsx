import { useState } from "react";
import { useContents } from "@/hooks/use-content";
import { ContentCard } from "@/components/content-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Loader2 } from "lucide-react";
import { useUser } from "@/hooks/use-auth";

export default function Feed() {
  const [filter, setFilter] = useState<'all' | 'listing' | 'talent_post'>('all');
  const { data: contents, isLoading } = useContents(
    filter === 'all' ? undefined : { type: filter }
  );
  const { data: user } = useUser();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Discover</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === 'talent' 
              ? "Latest casting calls and projects for you." 
              : "Find talents and creatives for your production."}
          </p>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto bg-card rounded-xl p-1 border border-white/5">
          {['all', 'listing', 'talent_post'].map((f) => (
             <Button
               key={f}
               variant="ghost"
               size="sm"
               onClick={() => setFilter(f as any)}
               className={`${filter === f ? 'bg-primary/10 text-primary' : 'text-muted-foreground'} capitalize rounded-lg`}
             >
               {f.replace('_', ' ').replace('all', 'Everything')}
             </Button>
          ))}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search by keyword, city, or role..." 
          className="pl-10 h-12 bg-card border-white/5 rounded-xl text-lg"
        />
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contents?.length === 0 ? (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              <p>No posts found matching your criteria.</p>
            </div>
          ) : (
            contents?.map((content) => (
              <ContentCard key={content.id} content={content} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
