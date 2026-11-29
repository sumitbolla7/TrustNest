import Image from 'next/image';
import Link from 'next/link';
import { publicMarket } from '@/config/marketMode.mjs';

const links = [
  ['/properties', 'Find a home'],
  ['/properties/demo', 'Sample rentals'],
  ['/trust-safety', 'Rental safety'],
  ['/community', 'Community services'],
  ['/discover/resources', 'Irish resources'],
  ['/info/about', 'About'],
  ['/info/help', 'Help centre'],
  ['/info/contact', 'Contact'],
  ['/info/privacy', 'Privacy'],
  ['/info/terms', 'Terms'],
  ['/info/cookies', 'Cookies'],
  ['/photo-credits', 'Photo credits'],
];

export default function Footer() {
  return (
    <footer className='mt-16 border-t border-brand-100 bg-white text-slate-700'>
      <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-8 sm:px-8'>
        <div className='flex items-center gap-3'>
          <Image src='/icon.svg' width={36} height={36} alt='' unoptimized />
          <div><p className='font-bold text-brand-800'>TrustNest</p><p className='text-sm'>Find home. Find trust.</p></div>
        </div>
        <nav aria-label='Footer' className='flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold'>
          {links.filter(([href]) => href !== '/properties/demo' || !publicMarket()).map(([href, label]) => <Link key={href} href={href} className='text-brand-700 hover:underline'>{label}</Link>)}
        </nav>
        <small>© {new Date().getFullYear()} TrustNest</small>
      </div>
    </footer>
  );
}
