import { Suspense } from 'react';
import { BookingFallback, BookingOffersPage } from '../../../components/BookingPages';

export const metadata = { title: 'عروض — SkyTour' };

export default function Page() {
  return (
    <Suspense fallback={<BookingFallback />}>
      <BookingOffersPage />
    </Suspense>
  );
}
