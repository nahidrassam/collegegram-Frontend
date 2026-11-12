import type { MediaStepProps } from "@/types/newpost";
import { useRef } from "react";


function MediaStep({ selectedImages, setSelectedImages }: MediaStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);


  return (
    <div>
      <input
        type="file"
        multiple
        accept="image/*,video/*"
        ref={fileInputRef}
        onChange={(event) => {
          console.log(event.target.files);
          const files = Array.from(event.target.files ?? []);
          setSelectedImages((previousImages) => [...previousImages, ...files]);
          
          
        }}
      />
    </div>
  );
}

export default MediaStep;