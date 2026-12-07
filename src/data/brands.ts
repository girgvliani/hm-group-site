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

// url: the manufacturer's official site (checked 25 Nov 2026).
export type Brand = { name: string; logo: string; url: string }

// Ordered profiles -> glass -> hardware -> sealants.
export const brands: Brand[] = [
  { name: 'Process', logo: process, url: 'https://www.process.com.tr/' },
  { name: 'Zahit', logo: zahit, url: 'https://zahit.com.tr/' },
  { name: 'Aluminance', logo: aluminance, url: 'https://aluminance.com.tr/' },
  { name: 'Saray', logo: saray, url: 'https://saray.com/' },
  { name: 'Accado', logo: accado, url: 'https://www.accado.com.tr/' },
  { name: 'Resman', logo: resman, url: 'https://resman.com.tr/tr' },
  { name: 'Adopen', logo: adopen, url: 'https://www.adopen.com.tr/' },
  { name: 'Şişecam', logo: sisecam, url: 'https://www.sisecam.com/' },
  { name: 'Roto', logo: roto, url: 'https://www.roto-frank.com/' },
  { name: 'Gretsch-Unitas', logo: gretschUnitas, url: 'https://www.g-u.com/' },
  { name: 'dormakaba', logo: dormakaba, url: 'https://www.dormakaba.com/tr-tr' },
  { name: 'Vorne', logo: vorne, url: 'https://www.vorne.com.tr/' },
  { name: 'Sika', logo: sika, url: 'https://www.sika.com/' },
  { name: 'Soudal', logo: soudal, url: 'https://www.soudal.com/' },
]
