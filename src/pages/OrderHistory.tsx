import Navbar from '../components/Navbar'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useNavigate } from 'react-router-dom'

const OrderHistory = () => {
  const navigate = useNavigate()
  
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
      <div className="absolute top-10 -left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse delay-700"></div>

      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1">
        <Navbar showSearch={false} hideWishlist={false} />
        
        <main className="flex-1 flex flex-col container mx-auto px-4 md:px-8 py-8 lg:py-12 relative z-10 max-w-4xl">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8 tracking-tight">Order History</h1>
          
          <Card className="shadow-lg border-primary/10 bg-card/80 backdrop-blur-md">
            <CardContent className="p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6 text-muted-foreground shadow-sm">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-3">Order History is Moving!</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">
                You can now view and manage all your past and current orders directly from your personal User Dashboard.
              </p>
              <Button onClick={() => navigate('/dashboard')} size="lg" className="px-8 font-semibold shadow-md">
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}

export default OrderHistory
