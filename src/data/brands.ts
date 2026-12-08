// Manufacturers whose systems, hardware and sealants HM Group supplies.
// Logos are client-supplied (WhatsApp, 22 Nov 2026), trimmed to the artwork.
import process from '../assets/images/brands/process.png'
import zahit from '../assets/images/brands/zahit.png'
import aluminance from '../assets/images/brands/aluminance.png'
import saray from '../assets/images/brands/saray.png'
import accado from '../assets/images/brands/accado.png'
import resman from '../assets/images/brands/resman.png'
import adopen from '../assets/images/brands/adopen.png'
import sisecam from '../assets/images/brands/sisecam.png'
import roto from '../assets/images/brands/roto.png'
import gretschUnitas from '../assets/images/brands/gretsch-unitas.png'
import dormakaba from '../assets/images/brands/dormakaba.png'
import vorne from '../assets/images/brands/vorne.png'
import sika from '../assets/images/brands/sika.png'
import soudal from '../assets/images/brands/soudal.png'

// Shown without links (client's request, 9 Dec 2026).
export type Brand = { name: string; logo: string }

// Ordered profiles -> glass -> hardware -> sealants.
export const brands: Brand[] = [
  { name: 'Process', logo: process },
  { name: 'Zahit', logo: zahit },
  { name: 'Aluminance', logo: aluminance },
  { name: 'Saray', logo: saray },
  { name: 'Accado', logo: accado },
  { name: 'Resman', logo: resman },
  { name: 'Adopen', logo: adopen },
  { name: 'Şişecam', logo: sisecam },
  { name: 'Roto', logo: roto },
  { name: 'Gretsch-Unitas', logo: gretschUnitas },
  { name: 'dormakaba', logo: dormakaba },
  { name: 'Vorne', logo: vorne },
  { name: 'Sika', logo: sika },
  { name: 'Soudal', logo: soudal },
]
