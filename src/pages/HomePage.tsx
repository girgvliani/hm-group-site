import { useTranslation } from 'react-i18next'
import Hero from '../sections/Hero'
import Systems from '../sections/Systems'
import ProjectSlider from '../sections/ProjectSlider'
import AreasOfExpertise from '../sections/AreasOfExpertise'
import PurposeBanner from '../sections/PurposeBanner'
import StudioProcess from '../sections/StudioProcess'
import Brands from '../sections/Brands'
import Seo from '../components/Seo'

export default function HomePage() {
  const { t } = useTranslation()

  return (
    <>
      <Seo description={t('home.meta.description')} />
      <Hero />
      <Systems />
      <ProjectSlider />
      <AreasOfExpertise />
      <PurposeBanner />
      <StudioProcess />
      <Brands />
    </>
  )
}
