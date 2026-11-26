import { MagneticButton } from '../components/MagneticButton';

export function NotFoundPage() {
  return (
    <section className="bg-[#F6F5F0] text-[#111111] min-h-[78svh] flex items-center pt-28 pb-20">
      <div className="editorial-container">
        <div className="max-w-2xl space-y-6">
          <p className="type-label text-[#4A5262]">404 · Page Not Found</p>
          <h1 className="type-section font-normal text-[#101C34]">
            This path does not exist.
          </h1>
          <p className="text-lg leading-relaxed text-[#4A5262]">
            The page you requested may have moved or the URL may be mistyped.
            Return to Expath Philippines or explore our Philippine visa guides.
          </p>
          <div className="pt-4 flex flex-wrap gap-4">
            <MagneticButton to="/" variant="navy">
              Return Home
            </MagneticButton>
            <MagneticButton to="/services" variant="outline-dark">
              Explore Visa Services
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
