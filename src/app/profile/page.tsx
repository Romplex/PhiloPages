import { RequireAuth } from "@/components/auth/require-auth";
import { ProfileHeader } from "@/components/profile/profile-header";
import { WoodenShelf } from "@/components/shelf/wooden-shelf";

export default function ProfilePage() {
  return (
    <RequireAuth>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <ProfileHeader />

        <div className="mt-10">
          <h2 className="font-heading mb-3 text-lg font-semibold">Mein Bücherregal</h2>
          <WoodenShelf />
        </div>
      </div>
    </RequireAuth>
  );
}
