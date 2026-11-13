import type { ReactNode, Dispatch, SetStateAction } from "react";

export interface NewPostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface NewPostManagerProps {
  children: (openModal: () => void) => ReactNode;
}

export interface AppSidebarProps {
  onCreatePost: () => void;
}

export interface NewPostOutletContext {
  openModal: () => void;
}

export interface EditedImage {
  file: File;
  zoom: number;
  positionX: number;
  positionY: number;
  aspectRatio: string;
}

export type NewPostStep = "media" | "size" | "description";

export interface SizeStepProps {
  selectedImages: File[];
  editedImages: EditedImage[];
  setEditedImages: Dispatch<SetStateAction<EditedImage[]>>;
  currentSlide: number;
  setCurrentSlide: Dispatch<SetStateAction<number>>;
  onNext: () => void;
}


export interface MediaStepProps {
  selectedImages: File[];
  setSelectedImages: Dispatch<SetStateAction<File[]>>;
}
