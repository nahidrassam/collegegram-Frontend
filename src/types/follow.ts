export interface FollowerRelation {
  follower: {
    id: number | null;
    user_name: string | null;
    profile: {
      display_name: string | null;
      bio: string | null;
      profile_pic: string | null;
    };
    isBlockedByRequester: boolean;
  };
}

interface FollowerGroups {
  followersWhichFollowByRequestedUser: FollowerRelation[];
  followersWhichNotFollowByRequestedUser: FollowerRelation[];
}

export interface FollowersResponse {
  success: boolean;
  message: string;
  followers: FollowerGroups | string;
}

export interface FollowingRelation {
  following: {
    id: number | null;
    user_name: string | null;
    profile: {
      display_name: string | null;
      bio: string | null;
      profile_pic: string | null;
    };
    isBlockedByRequester: boolean;
  };
}

interface FollowingGroups {
  followingsWhichFollowByRequestedUser: FollowingRelation[];
  followingsWhichNotFollowByRequestedUser: FollowingRelation[];
}

export interface FollowingsResponse {
  success: boolean;
  message: string;
  followings: FollowingGroups | string;
}

export interface FollowResponse {
  success: boolean;
  message: string;
  result: {
    user_name: string;
    is_private: boolean;
    status: string;
  };
}
export type FollowRelation = FollowerRelation | FollowingRelation;
