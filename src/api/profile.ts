import type {
  UserProfileInfo,
} from "../types/profile";
import { handleResponse } from "./auth";

export async function userProfileInfo (): Promise<UserProfileInfo> {
    const response = await fetch("/api/profile-info", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        },
    });
    return handleResponse<UserProfileInfo>(response);
}
