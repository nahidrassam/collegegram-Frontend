import type { User } from "@/types/profile";

interface Props {
  p: User;
  postCount: number;
}

export function PrivateFollowBox({ p, postCount }: Props) {
  return (
    <>
      <li>{postCount} پست</li>
      <li onClick={() => ""}>{p.followersCount} دنبال کننده</li>
      <li onClick={() => ""}>{p.followingCount} دنبال شده</li>
    </>
  );
}
