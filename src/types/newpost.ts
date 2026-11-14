import type { ReactNode, Dispatch, SetStateAction } from "react";
import type { Area } from "react-easy-crop";

export interface NewPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated?: () => void;
}

export interface NewPostManagerProps {
  children: (openModal: () => void, postsVersion: number) => ReactNode;
}

export interface AppSidebarProps {
  onCreatePost: () => void;
}

export interface NewPostOutletContext {
  openModal: () => void;
  postsVersion: number;
}

export interface EditedImage {
  file: File;
  zoom: number;
  positionX: number;
  positionY: number;
  aspectRatio: string;
  rotation?: number;
}

export type NewPostStep = "media" | "size" | "description";

export type SlideEdit = {
  crop: { x: number; y: number };
  zoom: number;
  rotation: number;
  aspectRatio: number;
  croppedAreaPixels: Area | null;
};

export interface SizeStepProps {
  selectedImages: File[];
  currentSlide: number;
  setCurrentSlide: Dispatch<SetStateAction<number>>;
  slideEdits: Record<number, SlideEdit>;
  setSlideEdits: Dispatch<SetStateAction<Record<number, SlideEdit>>>;
}


export interface MediaStepProps {
  selectedImages: File[];
  setSelectedImages: Dispatch<SetStateAction<File[]>>;
}



export interface DescriptionStepProps {
  editedImages: EditedImage[];

  caption: string;
  setCaption: Dispatch<SetStateAction<string>>;

  tags: string[];
  setTags: Dispatch<SetStateAction<string[]>>;

  isCloseFriends: boolean;
  setIsCloseFriends: Dispatch<SetStateAction<boolean>>;

  commentsDisabled: boolean;
  setCommentsDisabled: Dispatch<SetStateAction<boolean>>;
}
