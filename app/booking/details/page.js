import { Suspense } from 'react';
import { BookingFallback, BookingDetailsPage } from '../../../components/BookingPages';

export const metadata = { title: 'تفاصيل — SkyTour' };

export default function Page() {
  return (
    <Suspense fallback={<BookingFallback />}>
      <BookingDetailsPage />
    </Suspense>
  );
}
