import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

interface SalesData {
  total_sales: number;
  total_orders: number;
  products_sold: number;
}

const SalesReports = () => {
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSalesData();
  }, []);

  const fetchSalesData = async () => {
    try {
      const response = await fetch('/api/artist_sales.php', {
        credentials: 'include'
      });
      const data = await response.json();
      if (data.success) {
        setSalesData(data.data);
      }
    } catch (error) {
      console.error('Error fetching sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background"></div>
      
      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1 max-w-7xl mx-auto px-4 w-full py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">Sales Reports</h1>
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <span className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="relative overflow-hidden group border-border/50 bg-card/80 backdrop-blur-md hover:border-primary/30 transition-all duration-300">
              <CardContent className="p-6">
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary opacity-10 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Sales</h3>
                <p className="text-3xl font-bold text-foreground">
                  ₱{salesData?.total_sales.toFixed(2) || '0.00'}
                </p>
              </CardContent>
            </Card>
            
            <Card className="relative overflow-hidden group border-border/50 bg-card/80 backdrop-blur-md hover:border-primary/30 transition-all duration-300">
              <CardContent className="p-6">
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-blue-500 opacity-10 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Orders</h3>
                <p className="text-3xl font-bold text-foreground">
                  {salesData?.total_orders || 0}
                </p>
              </CardContent>
            </Card>
            
            <Card className="relative overflow-hidden group border-border/50 bg-card/80 backdrop-blur-md hover:border-primary/30 transition-all duration-300">
              <CardContent className="p-6">
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-green-500 opacity-10 rounded-full transition-transform group-hover:scale-150 duration-500"></div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Products Sold</h3>
                <p className="text-3xl font-bold text-foreground">
                  {salesData?.products_sold || 0}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
        
        {/* Placeholder for future charts */}
        {!loading && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-8 duration-500 delay-150">
            <Card className="border-border/50 bg-card/80 backdrop-blur-md h-96 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <svg className="w-16 h-16 mx-auto mb-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-lg font-medium">Detailed Analytics</p>
                <p className="text-sm">Coming soon in the next update</p>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalesReports;
