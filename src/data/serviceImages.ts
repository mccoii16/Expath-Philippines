export type ServiceSlug =
  | 'srrv-retirement-visa'
  | '13a-marriage-visa'
  | '9g-working-visa'
  | '9a-tourist-visa-extension'
  | 'motion-for-reconsideration'
  | 'visa-downgrade'
  | 'ecc';

export interface ServiceImageAsset {
  slug: ServiceSlug;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position for landscape containers (16:10, 16:9, full-bleed hero) */
  objectPosition: string;
  /** CSS object-position for vertical/portrait containers (4:5 sticky preview) */
  portraitPosition: string;
  /** True when populated from the newly uploaded editorial service photography set */
  isUploadedEditorial: boolean;
}

export const SERVICE_IMAGES: Record<ServiceSlug, ServiceImageAsset> = {
  'srrv-retirement-visa': {
    slug: 'srrv-retirement-visa',
    src: '/assets/images/services/srrv-retirement.webp',
    width: 1672,
    height: 941,
    alt: 'Retired foreign couple smiling peacefully together beside a palm-lined tropical Philippine coastline',
    objectPosition: '28% 24%',
    portraitPosition: '26% 24%',
    isUploadedEditorial: true,
  },
  '13a-marriage-visa': {
    slug: '13a-marriage-visa',
    src: '/assets/images/services/13a-marriage-visa.webp',
    width: 1752,
    height: 897,
    alt: 'Foreign husband, Filipino wife, and their young child walking hand in hand along a sunlit tropical residential street in the Philippines',
    objectPosition: '50% 20%',
    portraitPosition: '48% 22%',
    isUploadedEditorial: true,
  },
  '9g-working-visa': {
    slug: '9g-working-visa',
    src: '/assets/images/services/9g-working-visa.webp',
    width: 1672,
    height: 941,
    alt: 'Foreign professional collaborating over a laptop and documents with a Filipino colleague in a modern office overlooking a Philippine business district',
    objectPosition: '52% 20%',
    portraitPosition: '46% 20%',
    isUploadedEditorial: true,
  },
  '9a-tourist-visa-extension': {
    slug: '9a-tourist-visa-extension',
    src: '/assets/images/services/9a-tourist-extension.webp',
    width: 1376,
    height: 768,
    alt: 'Sunlit Philippine limestone coastal cove and emerald tropical lagoon representing an extended holiday stay',
    objectPosition: '50% 50%',
    portraitPosition: '50% 50%',
    isUploadedEditorial: false,
  },
  'motion-for-reconsideration': {
    slug: 'motion-for-reconsideration',
    src: '/assets/images/services/motion-for-reconsideration.webp',
    width: 1774,
    height: 887,
    alt: 'Foreign national consulting closely at an office desk with a Filipino immigration specialist reviewing official case documents',
    objectPosition: '72% 22%',
    portraitPosition: '70% 22%',
    isUploadedEditorial: true,
  },
  'visa-downgrade': {
    slug: 'visa-downgrade',
    src: '/assets/images/services/visa-downgrade.webp',
    width: 1774,
    height: 887,
    alt: 'Foreign nationals reviewing their passports and visa status documents across a desk with a Filipino immigration consultant',
    objectPosition: '50% 20%',
    portraitPosition: '50% 20%',
    isUploadedEditorial: true,
  },
  ecc: {
    slug: 'ecc',
    src: '/assets/images/services/ecc-exit-clearance.webp',
    width: 1376,
    height: 768,
    alt: 'Modern sunlit Philippine international airport terminal architecture representing pre-departure immigration clearance',
    objectPosition: '50% 45%',
    portraitPosition: '50% 45%',
    isUploadedEditorial: false,
  },
};

export const ALL_SERVICE_IMAGE_URLS: string[] = Object.values(
  SERVICE_IMAGES
).map((img) => img.src);

export function getServiceImage(slug: string): ServiceImageAsset {
  return (
    SERVICE_IMAGES[slug as ServiceSlug] ??
    SERVICE_IMAGES['srrv-retirement-visa']
  );
}
