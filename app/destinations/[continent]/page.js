import { notFound } from 'next/navigation';
import ContinentPage from '../../../components/ContinentPage';
import { continentsData, getContinent } from '../../../lib/continents';

export function generateStaticParams() {
  return continentsData.map((c) => ({ continent: c.slug }));
}

export async function generateMetadata({ params }) {
  const { continent: slug } = await params;
  const continent = getContinent(slug);
  if (!continent) return {};
  return {
    title: `${continent.title} — SkyTour`,
    description: `${continent.subtitle}. ${continent.headingSub}.`,
  };
}

export default async function ContinentRoute({ params, searchParams }) {
  const { continent: slug } = await params;
  const continent = getContinent(slug);
  if (!continent) notFound();
  const query = await searchParams;
  return <ContinentPage continent={continent} initialType={query?.type || null} />;
}
