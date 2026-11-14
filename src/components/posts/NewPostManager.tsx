import { useState } from "react";
import NewPostModal from "./NewPostModal";
import type { NewPostManagerProps } from "@/types/newpost";
function NewPostManager({ children }: NewPostManagerProps) {
  const [isOpen, setIsOpen] = useState(false);

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }
  return (
    <>
      {children(openModal)}
      <NewPostModal isOpen={isOpen} onClose={closeModal} />
    </>
  );
}
export default NewPostManager;
