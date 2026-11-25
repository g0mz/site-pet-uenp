import { Cabecalho } from '@/components/Cabecalho'
import { SmoothScroll } from '@/motion/SmoothScroll'
import { About } from '@/sections/About'
import { Editions } from '@/sections/Editions'
import { Hero } from '@/sections/Hero'
import { HowItWorks } from '@/sections/HowItWorks'
import { Signup } from '@/sections/Signup'
import { Team } from '@/sections/Team'

export default function App() {
  return (
    <SmoothScroll>
      <Cabecalho />
      <main>
        <Hero />
        <About />
        <HowItWorks />
        <Editions />
        <Team />
        <Signup />
      </main>
      <footer className="bg-tinta px-5 py-10 text-papel">
        <p className="mx-auto max-w-6xl">
          Quintas da Ciência da UENP, um projeto do PET Biologia no Campus Luiz Meneghel, em
          Bandeirantes (PR).
        </p>
      </footer>
    </SmoothScroll>
  )
}
