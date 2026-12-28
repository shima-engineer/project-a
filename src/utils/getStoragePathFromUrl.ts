export const getStoragePathFromUrl = (url: string, bucket: string): string => {
  const pathname = new URL(url).pathname;
  const prefix = `/storage/v1/object/public/${bucket}/`;

  if (!pathname.startsWith(prefix)) {
    throw new Error("無効なStorage URLです。");
  }

  return decodeURIComponent(pathname.slice(prefix.length));
};
