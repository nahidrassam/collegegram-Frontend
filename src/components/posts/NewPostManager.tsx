import { useState } from "react";
import NewPostModal from "./NewPostModal";
import type { NewPostManagerProps } from "@/types/newpost";
function NewPostManager({ children }: NewPostManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [postsVersion, setPostsVersion] = useState(0);

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }
  return (
    <>
      {children(openModal, postsVersion)}
      <NewPostModal isOpen={isOpen} onClose={closeModal} onPostCreated={() => setPostsVersion((v) => v + 1)} />
    </>
  );
}
export default NewPostManager;
