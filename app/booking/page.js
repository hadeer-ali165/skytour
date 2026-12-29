import { Suspense } from 'react';
import { BookingFallback, BookingFormPage } from '../../components/BookingPages';

export const metadata = { title: 'احجز رحلتك الآن — SkyTour' };

export default function Page() {
  return (
    <Suspense fallback={<BookingFallback />}>
      <BookingFormPage />
    </Suspense>
  );
}
