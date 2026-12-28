import Footer from '@/components/footer'
import Navbar from '@/components/navbar'
import HomeAttention from '@/components/home/film/HomeAttention'
import HomeDirectLine from '@/components/home/HomeDirectLine'
import HomeFaq from '@/components/home/HomeFaq'
import HomeFinale from '@/components/home/HomeFinale'
import HomeHashScrollStabilizer from '@/components/home/HomeHashScrollStabilizer'
import HomeHero from '@/components/home/HomeHero'
import HomeHowToGetIn from '@/components/home/HomeHowToGetIn'
import HomeLogoRail from '@/components/home/HomeLogoRail'
import HomeLove from '@/components/home/HomeLove'
import HomeNumbers from '@/components/home/HomeNumbers'
import HomeServices from '@/components/home/HomeServices'
import HomeStories from '@/components/home/HomeStories'

export default function ClientPage() {
  return (
    <div className="flex min-h-svh flex-col bg-transparent font-sans text-foreground">
      <Navbar />
      <HomeHashScrollStabilizer />
      <main className="flex-1" id="main-content" tabIndex={-1}>
        {/* One day on one page: it opens in full light, the work and the
            proof happen in it, and the lights go out at the invitation. */}
        <HomeHero />
        <HomeLogoRail />
        <HomeAttention />
        <HomeStories />
        <HomeNumbers />
        <HomeServices />
        <HomeLove />
        <HomeDirectLine />
        <HomeHowToGetIn />
        <HomeFaq />
        <HomeFinale />
      </main>
      <Footer />
    </div>
  )
}
