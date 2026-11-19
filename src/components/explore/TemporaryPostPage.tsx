import { useParams } from "react-router";

export default function TemporaryPostPage() {
  const { postId } = useParams();

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p>صفحه موقت پست شماره {postId}</p>
    </div>
  );
}