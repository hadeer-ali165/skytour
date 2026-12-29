import { Suspense } from 'react';
import { BookingFallback, BookingCancelPage } from '../../../components/BookingPages';

export const metadata = { title: 'إلغاء — SkyTour' };

export default function Page() {
  return (
    <Suspense fallback={<BookingFallback />}>
      <BookingCancelPage />
    </Suspense>
  );
}
