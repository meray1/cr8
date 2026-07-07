export const formatImageUrl = (image?: string): string => {
  if (!image) return '/img/avatar-placeholder.png'
  if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('data:') || image.startsWith('/')) {
    return image
  }
  return `https://cr8appdev.dcism.org/${image}`
}
