import ContinentPage from '../../components/ContinentPage';
import { allContinent } from '../../lib/continents';

export const metadata = {
  title: 'كل الوجهات السياحية — SkyTour',
  description: 'اكتشف أجمل وجهات العالم مع سكاي تور: رحلات لكل القارات بأسعار مميزة.',
};

export default async function AllDestinationsPage({ searchParams }) {
  const params = await searchParams;
  return <ContinentPage continent={allContinent} initialType={params?.type || null} />;
}
