import { type ContentWithUser } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, DollarSign, Clock, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

interface ContentCardProps {
  content: ContentWithUser;
}

export function ContentCard({ content }: ContentCardProps) {
  const isListing = content.type === "listing";
  const ownerName = content.owner.clientProfile?.companyName || content.owner.firstName || "Unknown";
  
  return (
    <Link href={`/content/${content.id}`} className="block group">
      <Card className="glass-card hover:border-primary/50 transition-all duration-300 overflow-hidden cursor-pointer h-full flex flex-col">
        {content.mediaUrls?.[0] && (
          <div className="h-48 w-full overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
            <img 
              src={content.mediaUrls[0]} 
              alt={content.title}
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute bottom-3 left-3 z-20 flex gap-2">
              <Badge variant={isListing ? "default" : "secondary"} className="bg-background/80 backdrop-blur text-foreground">
                {isListing ? "Casting Call" : "Talent"}
              </Badge>
              {content.isPaid && (
                <Badge variant="outline" className="bg-green-500/20 border-green-500/50 text-green-200">
                  <DollarSign className="w-3 h-3 mr-1" /> Paid
                </Badge>
              )}
            </div>
          </div>
        )}

        <div className="p-5 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">
              {content.title}
            </h3>
          </div>

          <div className="flex items-center text-sm text-muted-foreground mb-4 gap-4">
            <span className="flex items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-[10px] text-white font-bold">
                {ownerName[0]}
              </div>
              {ownerName}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {content.createdAt && formatDistanceToNow(new Date(content.createdAt), { addSuffix: true })}
            </span>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
            {content.body}
          </p>

          <div className="flex flex-wrap gap-2 mt-auto">
            {content.city && (
              <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                <MapPin className="w-3 h-3 mr-1" /> {content.city}
              </Badge>
            )}
            {content.category && (
              <Badge variant="outline" className="text-xs font-normal text-muted-foreground capitalize">
                {content.category}
              </Badge>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
