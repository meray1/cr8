import { useState } from 'react'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table'
import { Badge } from '../components/ui/Badge'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'orders'>('overview')

  // Mock data for the demo
  const stats = [
    { label: 'Total Revenue', value: '₱124,500', trend: '+14%', color: 'bg-green-500' },
    { label: 'Active Users', value: '1,429', trend: '+5%', color: 'bg-blue-500' },
    { label: 'Total Orders', value: '384', trend: '+21%', color: 'bg-purple' },
    { label: 'Pending Artist Apps', value: '12', trend: '-2%', color: 'bg-yellow-500' }
  ]

  const recentUsers = [
    { id: 1, name: 'Demo Artist', email: 'artist@demo.com', role: 'artist', joinDate: '2026-07-07' },
    { id: 2, name: 'Demo Customer', email: 'customer@demo.com', role: 'customer', joinDate: '2026-07-07' },
    { id: 3, name: 'Jane Doe', email: 'jane@example.com', role: 'customer', joinDate: '2026-07-06' },
    { id: 4, name: 'John Smith', email: 'john@example.com', role: 'artist', joinDate: '2026-07-05' },
  ]

  const recentOrders = [
    { id: 'ORD-1234', customer: 'Demo Customer', total: '₱189.97', status: 'Processing', date: '2026-07-07' },
    { id: 'ORD-1233', customer: 'Jane Doe', total: '₱49.99', status: 'Delivered', date: '2026-07-06' },
    { id: 'ORD-1232', customer: 'Alice Wong', total: '₱129.98', status: 'Shipped', date: '2026-07-05' },
  ]

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background"></div>
      
      <div className="relative z-10 flex flex-col h-full overflow-hidden flex-1">
        <Navbar showSearch={false} hideWishlist={false} />
        
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">Admin Control Panel</h1>
              <p className="text-muted-foreground mt-1">Welcome back, {user?.first_name || 'Admin'}. Here's what's happening today.</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline">
                Export Report
              </Button>
              <Button>
                System Settings
              </Button>
            </div>
          </div>

          {/* Custom Tabs */}
          <div className="flex gap-2 mb-8 border-b border-border pb-px overflow-x-auto no-scrollbar">
            {['overview', 'users', 'orders'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-3 font-semibold text-base transition-colors border-b-2 whitespace-nowrap ${
                  activeTab === tab 
                    ? 'border-primary text-primary' 
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                  <Card key={idx} className="relative overflow-hidden group border-border/50 bg-card/80 backdrop-blur-md hover:border-primary/30 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className={`absolute -top-6 -right-6 w-24 h-24 ${stat.color} opacity-10 rounded-full transition-transform group-hover:scale-150 duration-500`}></div>
                      <p className="text-muted-foreground font-medium mb-2 text-sm">{stat.label}</p>
                      <h3 className="text-3xl font-bold text-foreground">{stat.value}</h3>
                      <span className={`inline-block mt-3 text-sm font-semibold ${stat.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                        {stat.trend} from last month
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Charts Placeholder */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="col-span-1 lg:col-span-2 border-border/50 bg-card/80 backdrop-blur-md">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-foreground mb-6">Revenue Overview</h3>
                    <div className="h-64 flex items-end justify-between gap-2 border-b border-border pb-4">
                      {[40, 60, 45, 80, 55, 90, 75].map((height, i) => (
                        <div key={i} className="w-full bg-primary/20 hover:bg-primary/50 rounded-t-md transition-all relative group cursor-pointer" style={{ height: `${height}%` }}>
                          <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-foreground text-background text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none font-medium">
                            ₱{height * 1000}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between mt-3 text-xs text-muted-foreground font-medium">
                      <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="col-span-1 border-border/50 bg-card/80 backdrop-blur-md flex flex-col">
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold text-foreground mb-6">Top Artists</h3>
                    <div className="flex-1 flex flex-col justify-center space-y-6">
                      {['Creative Studio', 'Digital Dreams', 'Minimalist Co'].map((name, i) => (
                        <div key={i} className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg border border-primary/20">
                            #{i + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground">{name}</h4>
                            <div className="w-full bg-secondary rounded-full h-2 mt-2 overflow-hidden">
                              <div className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${100 - (i * 20)}%` }}></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <Card className="border-border/50 bg-card/80 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="text-xl font-bold text-foreground">User Management</h3>
                <div className="w-full sm:w-64">
                  <Input type="text" placeholder="Search users..." className="h-9" />
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentUsers.map(u => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'artist' ? 'default' : 'secondary'}>
                          {u.role.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.joinDate}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-8 px-2 text-primary hover:text-primary/80">
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}

          {activeTab === 'orders' && (
            <Card className="border-border/50 bg-card/80 backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="text-xl font-bold text-foreground">Recent Orders</h3>
                <div className="w-full sm:w-64">
                  <Input type="text" placeholder="Search orders..." className="h-9" />
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map(o => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium">{o.id}</TableCell>
                      <TableCell>{o.customer}</TableCell>
                      <TableCell className="font-bold">{o.total}</TableCell>
                      <TableCell>
                        <Badge variant={
                          o.status === 'Delivered' ? 'success' : 
                          o.status === 'Processing' ? 'warning' : 'secondary'
                        }>
                          {o.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{o.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
