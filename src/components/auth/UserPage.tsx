import { UserProfielInfo } from "../shared/UserProfileInfo";
import EditProfileModal from "../profile/EditProfileModal";
import { Dialog } from "@/components/ui/dialog";

export function UserPage() {
  return (
    <div className="relative w-full flex flex-col items-center justify-center md:items-center">
      <Dialog>
        <UserProfielInfo />
        <EditProfileModal />
      </Dialog>
    </div>
  );
}
