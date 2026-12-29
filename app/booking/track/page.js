import { Suspense } from 'react';
import { BookingFallback, BookingTrackPage } from '../../../components/BookingPages';

export const metadata = { title: 'متابعة — SkyTour' };

export default function Page() {
  return (
    <Suspense fallback={<BookingFallback />}>
      <BookingTrackPage />
    </Suspense>
  );
}
