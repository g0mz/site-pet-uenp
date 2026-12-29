import { Cabecalho } from '@/components/Cabecalho'
import { Rodape } from '@/components/Rodape'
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
      <Rodape />
    </SmoothScroll>
  )
}
