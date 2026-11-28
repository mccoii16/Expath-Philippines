import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAY_GOAL_OPTIONS,
  DISCOVERY_DISCLAIMER,
  getStayGoalRecommendation,
} from './visaDiscovery';
import {
  mapSlugToServiceOption,
  validateConsultationInput,
} from './formValidation';
import { getRouteSeoMetadata } from './seo';
import { VISA_SERVICES } from '../data/services';
import { OFFICIAL_ASSETS, VERIFIED_TESTIMONIALS } from '../data/brand';
import {
  ALL_SERVICE_IMAGE_URLS,
  SERVICE_IMAGES,
  type ServiceSlug,
} from '../data/serviceImages';
import {
  formatSlideCounter,
  nextSlideIndex,
  prevSlideIndex,
  resolveSwipeAction,
} from './testimonials';

test('visaDiscovery maps all six visitor stay goals to valid service slugs', () => {
  const validSlugs = new Set(VISA_SERVICES.map((s) => s.slug));
  assert.equal(STAY_GOAL_OPTIONS.length, 6);

  for (const option of STAY_GOAL_OPTIONS) {
    const rec = getStayGoalRecommendation(option.id);
    assert.equal(rec.id, option.id);
    assert.ok(
      validSlugs.has(rec.primaryServiceSlug),
      `Missing primary slug ${rec.primaryServiceSlug}`
    );
    for (const sec of rec.secondaryServiceSlugs) {
      assert.ok(validSlugs.has(sec), `Missing secondary slug ${sec}`);
    }
    assert.ok(rec.consultationPrefill.length > 0);
  }

  assert.match(DISCOVERY_DISCLAIMER, /preliminary guidance/i);
});

test('formValidation rejects empty/invalid payloads without substituting fallback values', () => {
  const invalid = validateConsultationInput({
    fullName: 'A',
    email: 'not-an-email',
    phone: 'abc!!!',
    service: '',
    message: 'short',
    consent: false,
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.service);
  assert.ok(invalid.errors.message);
  assert.ok(invalid.errors.consent);
});

test('formValidation accepts well-formed consultation payload and sanitizes whitespace', () => {
  const valid = validateConsultationInput({
    fullName: '  Elena Vance  ',
    email: ' elena@example.com ',
    phone: '+63 946 341 2863',
    nationality: 'United Kingdom',
    service: 'SRRV Retirement Visa',
    currentLocation: 'Cebu City',
    message: 'Planning to relocate to Cebu later this year and apply for SRRV Classic.',
    consent: true,
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
  assert.equal(valid.sanitized.fullName, 'Elena Vance');
  assert.equal(valid.sanitized.email, 'elena@example.com');
});

test('mapSlugToServiceOption resolves every service slug to its consultation option', () => {
  for (const svc of VISA_SERVICES) {
    const mapped = mapSlugToServiceOption(svc.slug);
    assert.ok(mapped.length > 0, `Expected prefill option for ${svc.slug}`);
  }
});

test('SEO metadata provides unique titles, descriptions, and JSON-LD for all 7 services and core routes', () => {
  const paths = [
    '/',
    '/about',
    '/services',
    '/faq',
    '/contact',
    '/privacy-policy',
    '/terms',
    ...VISA_SERVICES.map((s) => s.path),
  ];

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const path of paths) {
    const meta = getRouteSeoMetadata(path, 'https://www.expathph.com');
    assert.ok(meta.title.length >= 20, `Short title on ${path}`);
    assert.ok(meta.description.length >= 80, `Short description on ${path}`);
    assert.ok(meta.jsonLd.length >= 1, `Missing JSON-LD on ${path}`);
    assert.ok(!titles.has(meta.title), `Duplicate title on ${path}`);
    assert.ok(!descriptions.has(meta.description), `Duplicate description on ${path}`);
    titles.add(meta.title);
    descriptions.add(meta.description);
  }

  // Service pages must include Organization + Service + BreadcrumbList + FAQPage
  const srrvMeta = getRouteSeoMetadata('/services/srrv-retirement-visa');
  const types = srrvMeta.jsonLd.map((d) => d['@type']);
  assert.ok(types.includes('ProfessionalService'));
  assert.ok(types.includes('Service'));
  assert.ok(types.includes('BreadcrumbList'));
  assert.ok(types.includes('FAQPage'));
});

test('testimonial carousel pure navigation and swipe helpers wrap cleanly', () => {
  assert.equal(nextSlideIndex(0, 4), 1);
  assert.equal(nextSlideIndex(3, 4), 0);
  assert.equal(prevSlideIndex(0, 4), 3);
  assert.equal(prevSlideIndex(2, 4), 1);
  assert.equal(resolveSwipeAction(-60), 'next');
  assert.equal(resolveSwipeAction(60), 'prev');
  assert.equal(resolveSwipeAction(20), null);
  assert.equal(formatSlideCounter(0, 4), '01 / 04');
  assert.equal(formatSlideCounter(3, 4), '04 / 04');
});

test('official uploaded brand assets and all four genuine testimonials are wired cleanly', () => {
  assert.equal(OFFICIAL_ASSETS.logo.src, '/assets/branding/expath-logo.png');
  assert.equal(OFFICIAL_ASSETS.logo.whiteSrc, '/assets/branding/expath-logo-white.png');
  assert.equal(OFFICIAL_ASSETS.accreditations.pra.webp, '/assets/accreditations/pra-accreditation.webp');
  assert.equal(OFFICIAL_ASSETS.accreditations.bi.webp, '/assets/accreditations/bi-accreditation.webp');
  assert.equal(OFFICIAL_ASSETS.team.webp, '/assets/team/expath-team.webp');

  assert.equal(VERIFIED_TESTIMONIALS.length, 4);
  const authors = VERIFIED_TESTIMONIALS.map((t) => t.author);
  assert.deepEqual(authors, ['Robert King', 'Lucinda Hope-Tyler', 'Paul Dale', 'Robert']);
  for (const t of VERIFIED_TESTIMONIALS) {
    assert.equal(t.rating, 5);
    assert.ok(t.quote.length > 40);
    assert.ok(t.service.includes('SRRV'));
  }
});

test('all 7 visa services map cleanly to organized WebP service photography with explicit dimensions and focal points', () => {
  assert.equal(VISA_SERVICES.length, 7);
  assert.equal(ALL_SERVICE_IMAGE_URLS.length, 7);

  const uniqueUrls = new Set<string>();
  for (const service of VISA_SERVICES) {
    const asset = SERVICE_IMAGES[service.slug as ServiceSlug];
    assert.ok(asset, `Missing SERVICE_IMAGES entry for ${service.slug}`);
    assert.equal(service.heroImage, asset.src);
    assert.match(service.heroImage, /^\/assets\/images\/services\/.+\.webp$/);
    assert.equal(service.heroImageWidth, asset.width);
    assert.equal(service.heroImageHeight, asset.height);
    assert.ok(service.heroImageWidth >= 1200, `Low width on ${service.slug}`);
    assert.ok(service.heroImageHeight >= 700, `Low height on ${service.slug}`);
    assert.ok(service.heroImageAlt.length >= 30, `Short alt on ${service.slug}`);
    assert.ok(service.heroObjectPosition.length > 0);
    assert.ok(service.heroPortraitPosition.length > 0);
    uniqueUrls.add(service.heroImage);
  }
  assert.equal(uniqueUrls.size, 7);

  // Confirm the 5 newly uploaded editorial service photos vs 2 retained legacy visuals
  const uploadedCount = Object.values(SERVICE_IMAGES).filter(
    (img) => img.isUploadedEditorial
  ).length;
  assert.equal(uploadedCount, 5);
  assert.equal(SERVICE_IMAGES['9a-tourist-visa-extension'].isUploadedEditorial, false);
  assert.equal(SERVICE_IMAGES.ecc.isUploadedEditorial, false);
});

test('protected SRRV data and six BI service pages maintain approved visual structure without agency-fee leakage', () => {
  const allSlugs = new Set(VISA_SERVICES.map((s) => s.slug));
  assert.equal(allSlugs.size, 7);

  const srrv = VISA_SERVICES.find((s) => s.slug === 'srrv-retirement-visa');
  assert.ok(srrv, 'SRRV service definition must exist');
  assert.equal(srrv.heroVariant, 'cinematic-bottom');
  assert.equal(srrv.quickFacts.length, 4);
  assert.ok(
    srrv.quickFacts.some((f) => f.label === 'Expath Agency Fee'),
    'SRRV must retain its Expath Agency Fee quick fact'
  );
  assert.equal(srrv.subOptions?.length, 3);
  assert.equal(srrv.documentGroups.length, 2);

  const sixBiSlugs = [
    '13a-marriage-visa',
    '9g-working-visa',
    '9a-tourist-visa-extension',
    'motion-for-reconsideration',
    'visa-downgrade',
    'ecc',
  ];

  for (const slug of sixBiSlugs) {
    const service = VISA_SERVICES.find((s) => s.slug === slug);
    assert.ok(service, `Missing service definition for ${slug}`);
    assert.equal(
      service.heroVariant,
      'cinematic-bottom',
      `Expected dark cinematic hero on ${service.slug}`
    );
    assert.equal(
      service.quickFacts.length,
      4,
      `Expected 4 integrated overview quickFacts on ${service.slug}`
    );
    assert.ok(service.documentGroups.length >= 1, `Missing document groups on ${service.slug}`);
    assert.ok(service.processSteps.length >= 4, `Missing process steps on ${service.slug}`);
    assert.ok(service.faqs.length >= 4, `Missing FAQs on ${service.slug}`);
    assert.equal(service.relatedSlugs.length, 3, `Expected 3 related services on ${service.slug}`);
    assert.ok(
      !service.relatedSlugs.includes(service.slug),
      `Service ${service.slug} must not link to itself`
    );
    for (const rel of service.relatedSlugs) {
      assert.ok(allSlugs.has(rel), `Unknown related slug ${rel} on ${service.slug}`);
    }

    const hasZeroFeeFact = service.quickFacts.some((f) =>
      /\$0\s*agency/i.test(f.value)
    );
    assert.equal(
      hasZeroFeeFact,
      false,
      `SRRV $0 Agency Fee must not leak onto ${service.slug}`
    );
  }
});
