import NextImage, { ImageProps } from "next/image";

export default function ImageOptim(props: ImageProps) {
  return (
    <NextImage
      priority={props.priority ?? false}
      sizes={props.sizes ?? "(max-width:600px) 100vw, 50vw"}
      placeholder="blur"
      blurDataURL="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10'%3E%3Crect width='16' height='10' fill='%23f4e5d2'/%3E%3C/svg%3E"
      {...props}
    />
  );
}
