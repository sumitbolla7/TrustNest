import { siteOrigin } from '@/utils/siteOrigin.mjs';
import '@fontsource-variable/inter';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AuthProvider from '@/components/AuthProvider';
import { ToastContainer } from 'react-toastify';
import { GlobalProvider } from '@/context/GlobalContext';
import '@/assets/styles/globals.css';
import 'react-toastify/dist/ReactToastify.css';
import { publicMarket, registrationOpen } from '@/config/marketMode.mjs';

export const metadata = {
  metadataBase: new URL(siteOrigin()),
  title: 'TrustNest | Find home. Find trust.',
  description: 'Find rental listings and connect with local listing owners.',
  openGraph: { title: 'TrustNest — Irish rentals', description: 'Find your next home in Ireland.', siteName: 'TrustNest', locale: 'en_IE', type: 'website', images: ['/brand/social.png'] },
  applicationName: 'TrustNest',
  twitter: { card: 'summary_large_image', images: ['/brand/social.png'] },
  keywords: ['Irish rentals', 'housing', 'TrustNest'],
};

const MainLayout = ({ children }) => {
  return (
    <html lang='en-IE'>
      <body>
        <GlobalProvider>
          <AuthProvider>
            <a href='#main-content' className='sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3'>Skip to content</a>
            <Navbar registrationOpen={registrationOpen()} />
            {!publicMarket() && <aside aria-label='Academic demonstration' className='bg-slate-100 px-4 py-2 text-center text-sm text-slate-800'>
              TrustNest · Secure Web Development Academic Project, National College of Ireland. Listings and photographs are illustrative. Please use fictional details and never send deposits, bank details or identity documents.
            </aside>}
            <main id='main-content'>{children}</main>
            <Footer />
            <ToastContainer position='bottom-right' newestOnTop />
          </AuthProvider>
        </GlobalProvider>
      </body>
    </html>
  );
};
export default MainLayout;
