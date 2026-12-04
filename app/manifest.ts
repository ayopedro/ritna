import type { MetadataRoute } from 'next';
import { SITE_NAME, SITE_SHORT_NAME } from '@/app/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_SHORT_NAME,
    description: "An insider's account of the making of an officer at the Nigerian Defence Academy, by Olufemi Akinwunmi.",
    start_url: '/',
    display: 'standalone',
    theme_color: '#0b1220',
    background_color: '#0b1220',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
