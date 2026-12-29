import { continentsData } from './continents';
import { offers as homeOffers } from './data';

/* Booking catalog: every continent trip + home offers, addressable via ?trip=<id>. */
export const bookingTrips = [
  {
    id: 'paris',
    title: 'رحلة باريس الساحرة',
    city: 'باريس',
    country: 'فرنسا',
    days: 5,
    price: 699,
    rating: '4.8',
    reviews: '985',
    img: '/images/stock/dest-paris.jpg',
  },
  ...continentsData.flatMap((c) =>
    c.trips.map((t, i) => ({
      id: `${c.slug}-${i}`,
      title: t.title,
      city: t.city,
      country: t.country,
      days: t.days,
      price: t.price,
      rating: t.rating,
      reviews: t.reviews,
      img: t.img,
    })),
  ),
  ...homeOffers.map((o, i) => ({
    id: `home-offer-${i}`,
    title: `رحلة ${o.title}`,
    city: o.title,
    country: o.title,
    days: parseInt(o.days, 10) || 5,
    price: o.price,
    oldPrice: o.oldPrice,
    rating: null,
    reviews: null,
    img: o.img,
  })),
];

export const bookingOffers = [
  {
    id: 'offer-paris',
    title: 'رحلة باريس',
    city: 'باريس',
    country: 'فرنسا',
    days: 5,
    price: 849,
    oldPrice: 999,
    discount: 15,
    category: 'flights',
    img: '/images/stock/dest-paris.jpg',
  },
  {
    id: 'offer-istanbul',
    title: 'رحلة إسطنبول',
    city: 'إسطنبول',
    country: 'تركيا',
    days: 6,
    price: 549,
    oldPrice: 699,
    discount: 21,
    category: 'hotels',
    img: '/images/stock/dest-istanbul.jpg',
  },
  {
    id: 'offer-dubai',
    title: 'رحلة دبي',
    city: 'دبي',
    country: 'الإمارات',
    days: 5,
    price: 599,
    oldPrice: 799,
    discount: 25,
    category: 'flights',
    img: '/images/stock/dest-dubai.jpg',
  },
];

const allTrips = [...bookingTrips, ...bookingOffers];

export function findTrip(id) {
  if (!id) return bookingTrips[0];
  return (
    allTrips.find((t) => t.id === id) ||
    allTrips.find((t) => t.title === id || t.city === id) ||
    bookingTrips[0]
  );
}

export const bookingMenuLinks = [
  '/booking',
  '/booking/offers?cat=flights',
  '/booking/offers?cat=hotels',
  '/booking/offers',
  '/booking/track',
  '/booking/cancel',
];
