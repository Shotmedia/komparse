import { useUser } from "@/hooks/use-auth";
import { useUpdateTalentProfile, useUpdateClientProfile } from "@/hooks/use-profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, User as UserIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@shared/routes";

export default function ProfilePage() {
  const { data: user, isLoading } = useUser();

  if (isLoading) return <div className="p-8"><Loader2 className="animate-spin mx-auto text-primary" /></div>;
  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary text-3xl font-bold">
          {user.firstName?.[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user.firstName} {user.lastName}</h1>
          <p className="text-muted-foreground capitalize">{user.role} Account</p>
        </div>
      </div>

      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6">Profile Settings</h2>
        {user.role === 'talent' ? (
          <TalentProfileForm user={user} />
        ) : (
          <ClientProfileForm user={user} />
        )}
      </Card>
    </div>
  );
}

function TalentProfileForm({ user }: { user: any }) {
  const { mutate, isPending } = useUpdateTalentProfile();
  const form = useForm({
    defaultValues: {
      bio: user.talentProfile?.bio || "",
      city: user.talentProfile?.city || "",
      age: user.talentProfile?.age || undefined,
      height: user.talentProfile?.height || "",
    }
  });

  return (
    <form onSubmit={form.handleSubmit((d) => mutate({ ...d, age: Number(d.age) }))} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Age</Label>
          <Input type="number" {...form.register('age')} />
        </div>
        <div className="space-y-2">
          <Label>Height (cm)</Label>
          <Input {...form.register('height')} placeholder="175cm" />
        </div>
      </div>
      <div className="space-y-2">
        <Label>City</Label>
        <Input {...form.register('city')} />
      </div>
      <div className="space-y-2">
        <Label>Bio</Label>
        <Textarea {...form.register('bio')} className="min-h-[100px]" />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  );
}

function ClientProfileForm({ user }: { user: any }) {
  const { mutate, isPending } = useUpdateClientProfile();
  const form = useForm({
    defaultValues: {
      companyName: user.clientProfile?.companyName || "",
      website: user.clientProfile?.website || "",
      description: user.clientProfile?.description || "",
      city: user.clientProfile?.city || "",
    }
  });

  return (
    <form onSubmit={form.handleSubmit((d) => mutate(d))} className="space-y-4">
      <div className="space-y-2">
        <Label>Company Name</Label>
        <Input {...form.register('companyName')} />
      </div>
      <div className="space-y-2">
        <Label>Website</Label>
        <Input {...form.register('website')} placeholder="https://" />
      </div>
       <div className="space-y-2">
        <Label>City / Headquarters</Label>
        <Input {...form.register('city')} />
      </div>
      <div className="space-y-2">
        <Label>About Company</Label>
        <Textarea {...form.register('description')} className="min-h-[100px]" />
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 w-4 h-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  );
}
