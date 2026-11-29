'use client';

import Image from 'next/image';
import { useState } from 'react';

const fallback = '/rentals/apartment.svg';
const supportedSource = /^(?:\/(?:images|rentals)\/[a-z0-9/_-]+\.(?:webp|jpe?g|png|svg)$|https:\/\/res\.cloudinary\.com\/)/i;

export default function PropertyImage({ src, alt, ...props }) {
  const [failed, setFailed] = useState(null);
  const display = typeof src === 'string' && supportedSource.test(src) && failed !== src ? src : fallback;
  return <Image {...props} src={display} alt={display === fallback && alt ? 'Rental illustration' : alt}
    unoptimized={props.unoptimized || display.startsWith('/')}
    onError={() => { if (display !== fallback) setFailed(src); }} />;
}
