import Hero from '../components/Hero';
import { Destinations, WhyUs, Offers } from '../components/Sections';
import Testimonials from '../components/Testimonials';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <main>
      <Hero />
      <Destinations />
      <WhyUs />
      <Offers />
      <Testimonials />
      <Footer />
    </main>
  );
}
