import towerGlassLowangle from '../assets/images/tower-glass-lowangle.jpg'
import eraPalaceStreet from '../assets/images/era-palace-street.jpg'
import residencePoolTerrace from '../assets/images/residence-pool-terrace.jpg'
import towerGlassCanyon from '../assets/images/tower-glass-canyon.jpg'

export interface ExpertiseArea {
  slug: string
  title: string
  description: string
  image: string
}

export const expertiseAreas: ExpertiseArea[] = [
  {
    slug: 'high-rise-residential',
    title: 'High-Rise Residential',
    description:
      'New-build towers shaped around real site constraints and how residents actually move through a building — from ground-floor retail to the top-floor units.',
    image: towerGlassLowangle,
  },
  {
    slug: 'facades-curtain-wall',
    title: 'Façades & Curtain Wall',
    description:
      'Glazing systems, cladding, and structural detailing carried through consistently from the ground floor to the roofline, on schedule and on budget.',
    image: eraPalaceStreet,
  },
  {
    slug: 'amenity-landscape',
    title: 'Amenity & Landscape',
    description:
      'Pools, terraces, and shared outdoor space treated as part of the building brief, not an afterthought once construction wraps.',
    image: residencePoolTerrace,
  },
  {
    slug: 'offices-workplaces',
    title: 'Offices & Workplaces',
    description:
      'Office floors and retail podiums built around how you actually work, not how they photograph empty in a leasing brochure.',
    image: towerGlassCanyon,
  },
]
