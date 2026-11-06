import { UserProfielInfo } from "../shared/UserProfileInfo"
import EditProfileModal from "../components/profile/EditProfileModal";

export function UserPage() {
    return (
        <div className="relative w-full flex flex-col items-center justify-center md:items-center">
        <UserProfielInfo/>
        <EditProfileModal />
        </div>
    )
}
