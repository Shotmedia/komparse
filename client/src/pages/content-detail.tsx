import { useRoute, Link } from "wouter";
import { useContent } from "@/hooks/use-content";
import { useCreateApplication } from "@/hooks/use-applications";
import { useUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, ArrowLeft, MapPin, DollarSign, Calendar, Send } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function ContentDetail() {
  const [match, params] = useRoute("/content/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: content, isLoading } = useContent(id);
  const { data: user } = useUser();
  const { mutate: apply, isPending: isApplying } = useCreateApplication();
  
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  if (isLoading) return <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!content) return <div>Not found</div>;

  const isOwner = user?.id === content.ownerId;
  const isTalent = user?.role === "talent";
  const isListing = content.type === "listing";

  const handleApply = () => {
    apply({
      listingId: content.id,
      talentId: user!.id,
      message,
    }, {
      onSuccess: () => setOpen(false)
    });
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <Link href="/feed" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Feed
      </Link>

      <div className="bg-card border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        {content.mediaUrls?.[0] && (
          <div className="h-64 md:h-96 w-full relative">
            <img 
              src={content.mediaUrls[0]} 
              alt={content.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
          </div>
        )}

        <div className="p-8 relative">
          <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
            <div>
              <div className="flex gap-3 mb-3">
                <Badge variant={isListing ? "default" : "secondary"}>
                  {isListing ? "Casting Call" : "Talent Post"}
                </Badge>
                {content.isPaid && <Badge variant="outline" className="border-green-500/50 text-green-400">Paid</Badge>}
                {content.category && <Badge variant="outline" className="capitalize">{content.category}</Badge>}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 font-display">{content.title}</h1>
              <div className="flex items-center gap-4 text-muted-foreground">
                 <span className="flex items-center gap-1">
                   <MapPin className="w-4 h-4" /> {content.city || "Remote/Unspecified"}
                 </span>
                 <span className="flex items-center gap-1">
                   <Calendar className="w-4 h-4" /> {content.createdAt ? format(new Date(content.createdAt), 'PPP') : 'Recently'}
                 </span>
              </div>
            </div>

            {isListing && isTalent && !isOwner && (
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full md:w-auto bg-primary text-primary-foreground">
                    Apply Now
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Apply for {content.title}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <Textarea 
                      placeholder="Write a short message to the casting director..." 
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[120px]"
                    />
                    <Button onClick={handleApply} disabled={isApplying} className="w-full">
                      {isApplying ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                      Send Application
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          <div className="prose prose-invert max-w-none prose-p:text-muted-foreground prose-headings:font-display">
             <h3 className="text-xl font-bold mb-4">Description</h3>
             <p className="whitespace-pre-line leading-relaxed">{content.body}</p>
             
             {content.requirements && (
               <>
                 <h3 className="text-xl font-bold mt-8 mb-4">Requirements</h3>
                 <p className="whitespace-pre-line">{content.requirements}</p>
               </>
             )}

             {content.compensationText && (
               <>
                 <h3 className="text-xl font-bold mt-8 mb-4">Compensation</h3>
                 <p className="whitespace-pre-line">{content.compensationText}</p>
               </>
             )}
          </div>
          
          <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-bold text-lg">
                 {content.owner?.firstName?.[0] || "U"}
              </div>
              <div>
                <p className="font-bold">{content.owner?.clientProfile?.companyName || `${content.owner?.firstName} ${content.owner?.lastName}`}</p>
                <p className="text-xs text-muted-foreground">Posted by {content.owner?.role}</p>
              </div>
            </div>
            
            {/* If user is client and looking at talent post */}
            {!isListing && !isOwner && user?.role === 'client' && (
              <Button variant="outline">Contact Talent</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
