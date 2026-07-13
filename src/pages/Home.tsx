import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'

const Home = () => {
  const { user } = useAuth()
  const [showTerms, setShowTerms] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-slide-up', 'opacity-100')
          entry.target.classList.remove('opacity-0', 'translate-y-8')
        }
      })
    }, observerOptions)

    const revealElements = document.querySelectorAll('.scroll-reveal')
    revealElements.forEach(el => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans overflow-x-hidden">
      <Navbar />

      <main className="flex-grow w-full flex flex-col">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden px-4 md:px-10 lg:px-20 mx-auto w-full max-w-7xl">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 scroll-reveal opacity-0 translate-y-8 transition-all duration-700">
              <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground">
                Welcome to CR8
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
                A Cozy Corner For <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">Everyday Creatives.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">
                CR8 is a mall-based rental space where creatives can showcase their work and engage in meet-ups, collaborations, and workshops.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link to="/shop" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm h-14 px-8 text-base">
                  Explore Shop
                </Link>
                
                {user?.role === 'artist' ? (
                  <Link to="/dashboard" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none border border-input hover:bg-secondary hover:text-secondary-foreground h-14 px-8 text-base">
                    Artist Dashboard
                  </Link>
                ) : user ? (
                  <Link to="/artist-application" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none border border-input hover:bg-secondary hover:text-secondary-foreground h-14 px-8 text-base">
                    Become an Artist
                  </Link>
                ) : (
                  <Link to="/login" className="inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none border border-input hover:bg-secondary hover:text-secondary-foreground h-14 px-8 text-base" onClick={() => localStorage.setItem('redirectAfterLogin', JSON.stringify({ action: 'sellProducts' }))}>
                    Start Selling
                  </Link>
                )}
              </div>
            </div>
            
            <div className="relative scroll-reveal opacity-0 translate-y-8 transition-all duration-700 delay-200">
              <div className="relative w-full aspect-square max-w-md mx-auto lg:max-w-none lg:mx-0">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-purple-500/20 rounded-full blur-3xl opacity-50 animate-pulse"></div>
                <img
                  src="/img/hero-landing.png"
                  alt="CR8 Marketplace"
                  className="relative z-10 w-full h-full object-contain animate-float drop-shadow-2xl"
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1000&auto=format&fit=crop'; (e.target as HTMLImageElement).className = "relative z-10 w-full h-full object-cover rounded-3xl shadow-2xl"; }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-24 bg-secondary/30 w-full">
          <div className="max-w-7xl mx-auto px-4 md:px-10 lg:px-20">
            <div className="text-center max-w-3xl mx-auto mb-16 scroll-reveal opacity-0 translate-y-8 transition-all duration-700">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Our Services</h2>
              <p className="text-lg text-muted-foreground">
                CR8 provides rental spaces for creatives to showcase their work, along with opportunities for collaboration, workshops, and community events.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  title: "Provide Space",
                  desc: "We offer shelves and racks for artists to showcase and sell their creations.",
                  icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                },
                {
                  title: "Promote Products",
                  desc: "We market items through social media, in-house events, and other promotional efforts.",
                  icon: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                },
                {
                  title: "Manage Inventory",
                  desc: "We track inventory and sales, providing detailed reports every Wednesday.",
                  icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                },
                {
                  title: "Timely Remittance",
                  desc: "Sales are processed and remitted efficiently every Thursday.",
                  icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                }
              ].map((service, index) => (
                <div key={index} className="bg-card border rounded-2xl p-8 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow scroll-reveal opacity-0 translate-y-8 duration-700" style={{ transitionDelay: `${index * 100}ms` }}>
                  <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={service.icon} />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">{service.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{service.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-72 h-72 bg-primary/5 rounded-full blur-3xl -z-10"></div>
          <div className="absolute top-1/2 right-0 -translate-y-1/2 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl -z-10"></div>
          
          <div className="max-w-4xl mx-auto px-4 md:px-10 text-center space-y-16">
            <div className="scroll-reveal opacity-0 translate-y-8 transition-all duration-700">
              <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">More Than Just a Marketplace</h2>
              <div className="p-8 md:p-12 bg-card border rounded-3xl shadow-sm">
                <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                  CR8 is a dynamic space for creativity, collaboration, and growth. Beyond selling unique creations, it hosts vibrant events and workshops, a community where local artists and makers can showcase their unique creations.
                </p>
              </div>
            </div>

            <div className="scroll-reveal opacity-0 translate-y-8 transition-all duration-700 delay-200">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground">
                Community <span className="text-muted-foreground font-light italic">for</span> creatives <span className="text-muted-foreground font-light italic">and</span> crafters
              </h2>
              <p className="text-xl md:text-2xl text-primary mt-6 font-medium">
                to connect and let their collection take shape.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Terms of Service Modal */}
      <Modal 
        isOpen={showTerms} 
        onClose={() => setShowTerms(false)}
        title="Terms of Service"
        maxWidth="lg"
        footer={<Button onClick={() => setShowTerms(false)}>Close</Button>}
      >
        <div className="space-y-6 text-muted-foreground">
          <p className="text-sm">Last Updated: December 19, 2025</p>
          
          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">1. Acceptance of Terms</h3>
            <p>By accessing and using CR8, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our services.</p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">2. User Accounts</h3>
            <p>When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.</p>
            <p className="mt-2">You are responsible for safeguarding your password and for all activities that occur under your account.</p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">3. Artist Responsibilities</h3>
            <p>Artists who sell products on CR8 agree to:</p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>Provide accurate product descriptions and images</li>
              <li>Fulfill orders in a timely manner</li>
              <li>Maintain product quality standards</li>
              <li>Respect intellectual property rights</li>
              <li>Not sell prohibited or illegal items</li>
            </ul>
          </section>

          {/* Further sections omitted for brevity but standard boilerplate remains... */}
          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">4. Purchases and Payments</h3>
            <p>All purchases are subject to product availability. We reserve the right to refuse any order. Prices are subject to change without notice.</p>
            <p className="mt-2">Payment methods include Cash on Delivery (COD) and GCash. For GCash payments, proof of payment must be uploaded during checkout.</p>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">Contact Information</h3>
            <p>For questions about these Terms, please contact us at:</p>
            <p className="mt-2">Email: cr8.ceb@gmail.com</p>
            <p>Instagram: @cr8.ceb</p>
          </section>
        </div>
      </Modal>

      {/* Privacy Policy Modal */}
      <Modal 
        isOpen={showPrivacy} 
        onClose={() => setShowPrivacy(false)}
        title="Privacy Policy"
        maxWidth="lg"
        footer={<Button onClick={() => setShowPrivacy(false)}>Close</Button>}
      >
        <div className="space-y-6 text-muted-foreground">
          <p className="text-sm">Last Updated: December 19, 2025</p>
          
          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">1. Information We Collect</h3>
            <p>We collect information that you provide directly to us, including:</p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>Personal information (name, email address, phone number)</li>
              <li>Delivery address</li>
              <li>Payment information</li>
              <li>Profile information</li>
              <li>Order history and preferences</li>
              <li>Product reviews and ratings</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">2. How We Use Your Information</h3>
            <p>We use the information we collect to:</p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>Process and fulfill your orders</li>
              <li>Communicate with you about your orders</li>
              <li>Send you notifications about your account</li>
              <li>Improve our services and user experience</li>
              <li>Prevent fraud and enhance security</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h3 className="font-semibold text-lg text-foreground mb-2">Contact Us</h3>
            <p>If you have questions about this Privacy Policy, please contact us at:</p>
            <p className="mt-2">Email: cr8.ceb@gmail.com</p>
            <p>Instagram: @cr8.ceb</p>
          </section>
        </div>
      </Modal>
    </div>
  )
}

export default Home
