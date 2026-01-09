import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@shared/routes";
import { useCreateContent } from "@/hooks/use-content";
import { useUser } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Loader2, ImagePlus } from "lucide-react";
import { useLocation } from "wouter";

export default function CreatePost() {
  const { data: user } = useUser();
  const { mutate: create, isPending } = useCreateContent();
  const [_, setLocation] = useLocation();

  const isClient = user?.role === 'client';
  
  const form = useForm({
    resolver: zodResolver(api.contents.create.input),
    defaultValues: {
      type: isClient ? "listing" : "talent_post",
      title: "",
      body: "",
      city: "",
      category: "",
      isPaid: false,
      mediaUrls: [],
    },
  });

  const onSubmit = (data: any) => {
    // Force type based on role security
    const finalData = {
      ...data,
      type: isClient ? "listing" : "talent_post",
      mediaUrls: data.mediaUrls ? [data.mediaUrls] : [] // Hack for simple string input to array
    };
    
    create(finalData, {
      onSuccess: () => setLocation("/feed"),
    });
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create Post</h1>
        <p className="text-muted-foreground mt-2">
          {isClient ? "Create a new casting call or job listing." : "Showcase your availability or portfolio update."}
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder={isClient ? "e.g. Actors needed for Commercial" : "e.g. Experienced Stunt Driver Available"} {...field} className="h-12 text-lg" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City/Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Berlin, Munich..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {isClient && (
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="komparse">Komparse (Extra)</SelectItem>
                        <SelectItem value="schauspiel">Schauspiel (Acting)</SelectItem>
                        <SelectItem value="protagonist">Protagonist</SelectItem>
                        <SelectItem value="influencer">Influencer</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          <FormField
            control={form.control}
            name="body"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="Describe the role, requirements, dates..." className="min-h-[150px]" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="mediaUrls"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cover Image URL (Optional)</FormLabel>
                <FormControl>
                   <div className="relative">
                      <ImagePlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input placeholder="https://..." {...field} className="pl-10" />
                   </div>
                </FormControl>
                <p className="text-xs text-muted-foreground">Paste a URL to an image for now.</p>
                <FormMessage />
              </FormItem>
            )}
          />

          {isClient && (
            <FormField
              control={form.control}
              name="isPaid"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/10 p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Paid Opportunity</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      Is this a paid role?
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          )}

          <div className="flex justify-end gap-4 pt-4">
            <Button variant="outline" type="button" onClick={() => setLocation("/feed")}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-primary text-primary-foreground min-w-[150px]">
              {isPending ? <Loader2 className="animate-spin w-4 h-4" /> : "Publish Post"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
