const CANONICAL_IMAGE = 'https://www.crestonhill.com/og-image.jpg';

/** Serve bundled social images from this build, without changing canonical URLs. */
export function deploymentSocialImage(html: string, deploymentHost?: string): string {
  if (!deploymentHost) return html;
  const image = new URL('/og-image.jpg', `https://${deploymentHost}`).href;
  return html.replaceAll(CANONICAL_IMAGE, image);
}
