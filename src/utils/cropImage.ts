import type { Area } from "react-easy-crop";

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", reject);

    image.src = url;
  });
}

export async function getCroppedImage(
  file: File,
  croppedAreaPixels: Area,
  rotation: number,
): Promise<File> {
  const imageUrl = URL.createObjectURL(file);

  try {
    const image = await createImage(imageUrl);

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not create canvas context");
    }

    const radians = (rotation * Math.PI) / 180;

    const rotatedWidth =
      Math.abs(Math.cos(radians) * image.width) +
      Math.abs(Math.sin(radians) * image.height);

    const rotatedHeight =
      Math.abs(Math.sin(radians) * image.width) +
      Math.abs(Math.cos(radians) * image.height);

    canvas.width = rotatedWidth;
    canvas.height = rotatedHeight;

    context.translate(rotatedWidth / 2, rotatedHeight / 2);
    context.rotate(radians);

    context.drawImage(image, -image.width / 2, -image.height / 2);

    const croppedCanvas = document.createElement("canvas");
    const croppedContext = croppedCanvas.getContext("2d");

    if (!croppedContext) {
      throw new Error("Could not create cropped canvas context");
    }

    croppedCanvas.width = croppedAreaPixels.width;
    croppedCanvas.height = croppedAreaPixels.height;

    croppedContext.drawImage(
      canvas,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
    );

    const blob = await new Promise<Blob>((resolve, reject) => {
      croppedCanvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Could not create cropped image"));
          }
        },
        file.type || "image/jpeg",
        0.92,
      );
    });

    return new File([blob], file.name, {
      type: blob.type,
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
