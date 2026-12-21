import Nav from '@/components/Nav';
import Words from '@/components/Words';
import Hero from '@/components/Hero';
import Work from '@/components/Work';
import Compare from '@/components/Compare';
import Services from '@/components/Services';
import Steps from '@/components/Steps';
import Testimonials from '@/components/Testimonials';
import Faq from '@/components/Faq';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

/* Pricing is left out on purpose for now. The component is still in src/components/Pricing.tsx. */
export default function Page() {
  return (
    <>
      <Words />
      <Nav />
      <main>
        <Hero />
        <Work />
        <Compare />
        <Services />
        <Steps />
        
        <Testimonials />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}


