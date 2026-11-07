import { UserProfielInfo } from "../shared/UserProfileInfo";
import EditProfileModal from "../profile/EditProfileModal";
import { Dialog } from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import type { UserProfileInfo } from "@/types/profile";
import { userProfileInfo } from "@/api/profile";



export function UserPage() {
  const [profile, setProfile] = useState<UserProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    userProfileInfo()
      .then((data) => {
        if (!ignore) setProfile(data);
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <p className="p-8">در حال بارگذاری...</p>;
  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!profile) return null;

  return (

    <div className="relative w-full flex flex-col items-center justify-center md:items-center">
      <Dialog>
        <UserProfielInfo profile={profile} />
        <EditProfileModal />
      </Dialog>
    </div>
  );
}
