import { OwnerUserProfielInfo } from "./OwnerUserProfileInfo";
import EditProfileModal from "../EditProfileModal";
import { Dialog } from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import type { UserProfileInfo, PostsInfo } from "@/types/profile";
import { userProfileInfo, getPosts } from "@/api/profile";
import { OwnerPostContainer } from "./OwnerPostsContaner";
import { useOutletContext } from "react-router";
import type { NewPostOutletContext } from "@/types/newpost";
import { notifyProfileUpdated } from "@/lib/profileEvents";

export function UserPage() {
  const { postsVersion } = useOutletContext<NewPostOutletContext>();

  const [profile, setProfile] = useState<UserProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [post, setPost] = useState<PostsInfo | null>(null);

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
  }, [postsVersion]);

  useEffect(() => {
    let ignore = false;
    getPosts()
      .then((data) => {
        if (!ignore) setPost(data);
      })
      .catch(() => {
        if (!ignore)
          setPost({
            success: false,
            message: "",
            data: [],
            pagination: { page: 1, limit: 0 },
          });
      });
    return () => {
      ignore = true;
    };
  }, [postsVersion]);

  const refreshProfile = async () => {
    try {
      const data = await userProfileInfo();
      setProfile(data);
      notifyProfileUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت پروفایل");
    }
  };

  if (loading) return <p className="p-8">در حال بارگذاری...</p>;
  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!profile) return null;
  return (
    <div className="relative w-full flex flex-1 flex-col min-h-0">
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <OwnerUserProfielInfo profile={profile} />
        <EditProfileModal
          profile={profile}
          onSuccess={async () => {
            await refreshProfile();
            setIsEditOpen(false);
          }}
          onClose={() => setIsEditOpen(false)}
          onPrivacyChange={refreshProfile}
        />
        <OwnerPostContainer posts={post} />
      </Dialog>
    </div>
  );
}
