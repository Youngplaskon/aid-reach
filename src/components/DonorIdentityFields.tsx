import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export interface DonorIdentity {
  anonymous: boolean;
  name: string;
  email: string;
}

export const emptyIdentity: DonorIdentity = { anonymous: false, name: "", email: "" };

interface Props {
  signedIn: boolean;
  value: DonorIdentity;
  onChange: (v: DonorIdentity) => void;
}

/** Sign-in-or-guest choice plus the "give anonymously" switch, shared by both donation forms. */
const DonorIdentityFields = ({ signedIn, value, onChange }: Props) => (
  <div className="space-y-4 rounded-xl border border-border p-4 bg-muted/40">
    {signedIn ? (
      <p className="text-sm text-muted-foreground">You're signed in — this gift will be saved to My Donations.</p>
    ) : (
      <>
        <p className="text-sm text-muted-foreground">
          <Link to="/auth" className="text-primary underline">Sign in</Link> to track this gift, or continue as a guest.
        </p>
        {!value.anonymous && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="guest-name">Your name (optional)</Label>
              <Input id="guest-name" maxLength={100} value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="guest-email">Email (optional)</Label>
              <Input id="guest-email" type="email" maxLength={255} value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} />
            </div>
          </div>
        )}
      </>
    )}
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor="give-anon" className="cursor-pointer">
        Give anonymously
        <span className="block text-xs font-normal text-muted-foreground">Your name won't be shown with this gift.</span>
      </Label>
      <Switch id="give-anon" checked={value.anonymous} onCheckedChange={(c) => onChange({ ...value, anonymous: c })} />
    </div>
  </div>
);

export default DonorIdentityFields;

export const identityPayload = (userId: string | null, id: DonorIdentity) => ({
  user_id: userId,
  is_anonymous: id.anonymous,
  donor_name: !userId && !id.anonymous ? id.name.trim().slice(0, 100) || null : null,
  donor_email: !userId && !id.anonymous ? id.email.trim().slice(0, 255) || null : null,
});
