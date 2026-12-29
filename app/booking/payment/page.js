import { Suspense } from 'react';
import { BookingFallback, BookingPaymentPage } from '../../../components/BookingPages';

export const metadata = { title: 'طرق — SkyTour' };

export default function Page() {
  return (
    <Suspense fallback={<BookingFallback />}>
      <BookingPaymentPage />
    </Suspense>
  );
}
