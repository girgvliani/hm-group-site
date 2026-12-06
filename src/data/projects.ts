import hamptonBatumiNight from '../assets/images/hampton-batumi-night.jpg'
import hamptonBatumiDay from '../assets/images/hampton-batumi-day.jpg'
import towerCoastalSunset from '../assets/images/tower-coastal-sunset.jpg'
import towerSunrisePalace from '../assets/images/tower-sunrise-palace.jpg'
import eraPalaceStreet from '../assets/images/era-palace-street.jpg'
import hotelRamadaPlaza from '../assets/images/hotel-ramada-plaza.jpg'
import towerGlassLowangle from '../assets/images/tower-glass-lowangle.jpg'
import towerWaveFacade from '../assets/images/tower-wave-facade.jpg'
import citySkylineAerial from '../assets/images/city-skyline-aerial.jpg'
import towerHillside from '../assets/images/tower-hillside.jpg'
import residencePoolTerrace from '../assets/images/residence-pool-terrace.jpg'

export type ProjectCategory = 'New Build' | 'Renovation' | 'Extension' | 'Interior'

export interface Project {
  slug: string
  name: string
  location: string
  type: ProjectCategory
  year: string
  image: string
  /** Extra views shown on the project page below the summary. */
  gallery?: string[]
  summary: string
  systems: string[]
}

export const projects: Project[] = [
  {
    slug: 'hampton-batumi',
    name: 'Hampton by Hilton complex',
    location: 'Batumi',
    type: 'New Build',
    year: '2024',
    image: hamptonBatumiNight,
    gallery: [hamptonBatumiDay],
    summary: 'Façade and balcony glazing for a mixed-use high-rise complex with a branded hotel, residential towers and a retail podium at street level.',
    systems: ['Façade glazing', 'Balcony glazing', 'Aluminium profiles'],
  },
  {
    slug: 'seaside-heights',
    name: 'Seaside Heights',
    location: 'Batumi Coast',
    type: 'New Build',
    year: '2024',
    image: towerCoastalSunset,
    summary: 'A 28-storey beachfront residential tower with a full amenity podium, set back from the promenade to keep every unit facing the water.',
    systems: ['Structural glazing curtain wall', 'Post-tensioned concrete frame', 'Rooftop amenity deck'],
  },
  {
    slug: 'sunrise-palace',
    name: 'Sunrise Palace',
    location: 'Kobuleti',
    type: 'New Build',
    year: '2023',
    image: towerSunrisePalace,
    summary: 'A hillside residential tower stepping down toward the coastal plain, with a landscaped retail podium at street level.',
    systems: ['Curtain wall glazing', 'Reinforced concrete core', 'Landscaped podium'],
  },
  {
    slug: 'era-palace',
    name: 'Era Palace',
    location: 'Batumi',
    type: 'Renovation',
    year: '2023',
    image: eraPalaceStreet,
    summary: 'A street-level refurbishment of an existing city-centre tower, reworking the façade and ground-floor retail frontage.',
    systems: ['Façade recladding', 'Ground-floor retail fit-out'],
  },
  {
    slug: 'ramada-plaza',
    name: 'Ramada Plaza',
    location: 'Batumi',
    type: 'New Build',
    year: '2022',
    image: hotelRamadaPlaza,
    summary: 'A branded hospitality tower delivered turnkey for an international hotel operator, from structural frame through to signage.',
    systems: ['Curved curtain wall', 'Hotel MEP fit-out', 'Illuminated signage structure'],
  },
  {
    slug: 'wave-residence',
    name: 'Wave Residence',
    location: 'Batumi',
    type: 'New Build',
    year: '2022',
    image: towerWaveFacade,
    summary: 'A curved glass residential tower with ground-floor restaurant and retail units, built above an active commercial street.',
    systems: ['Curved structural glazing', 'Concrete frame', 'Retail podium'],
  },
  {
    slug: 'lowland-tower',
    name: 'Lowland Tower',
    location: 'Batumi',
    type: 'New Build',
    year: '2021',
    image: towerGlassLowangle,
    summary: 'A slender residential tower on a tight urban plot, detailed to maximise glazing while meeting tight site setbacks.',
    systems: ['Unitised curtain wall', 'Reinforced concrete frame'],
  },
  {
    slug: 'panorama-heights',
    name: 'Panorama Heights',
    location: 'Batumi',
    type: 'Extension',
    year: '2021',
    image: citySkylineAerial,
    summary: 'A phased vertical extension added to an existing residential block, matching the original structural grid floor for floor.',
    systems: ['Vertical extension', 'Structural grid matching'],
  },
  {
    slug: 'hillside-terraces',
    name: 'Hillside Terraces',
    location: 'Batumi',
    type: 'Renovation',
    year: '2020',
    image: towerHillside,
    summary: 'A full façade and balcony refurbishment for an occupied residential tower, carried out without displacing residents.',
    systems: ['Occupied-building refurbishment', 'Balcony waterproofing'],
  },
  {
    slug: 'sanctuary-pool-terrace',
    name: 'Sanctuary Pool Terrace',
    location: 'Batumi',
    type: 'Interior',
    year: '2020',
    image: residencePoolTerrace,
    summary: 'A resort-style pool and landscaped terrace built as the shared amenity floor for a residential development.',
    systems: ['Pool engineering', 'Landscape integration', 'Outdoor decking'],
  },
]

export const projectCategories: ProjectCategory[] = ['New Build', 'Renovation', 'Extension', 'Interior']
