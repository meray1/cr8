import { useState } from 'react'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'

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
    <div className="min-h-screen bg-gray-50 flex flex-col font-outfit">
      <Navbar />
      
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="font-lilita text-4xl text-dark-purple">Admin Control Panel</h1>
            <p className="text-gray-600 mt-1">Welcome back, {user?.first_name || 'Admin'}. Here's what's happening today.</p>
          </div>
          <div className="flex gap-3">
            <button className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 font-medium transition-all">
              Export Report
            </button>
            <button className="bg-purple text-white px-4 py-2 rounded-lg shadow-md hover:bg-dark-purple font-medium transition-all">
              System Settings
            </button>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="flex gap-2 mb-8 border-b border-gray-200 pb-px">
          {['overview', 'users', 'orders'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 font-lilita text-lg transition-colors border-b-2 ${
                activeTab === tab 
                  ? 'border-purple text-purple' 
                  : 'border-transparent text-gray-500 hover:text-dark-purple'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className={`absolute top-0 right-0 w-24 h-24 ${stat.color} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`}></div>
                  <p className="text-gray-500 font-medium mb-1">{stat.label}</p>
                  <h3 className="text-3xl font-lilita text-dark-purple">{stat.value}</h3>
                  <span className={`inline-block mt-2 text-sm font-bold ${stat.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                    {stat.trend} from last month
                  </span>
                </div>
              ))}
            </div>

            {/* Charts Placeholder */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-lilita text-xl text-dark-purple mb-4">Revenue Overview</h3>
                <div className="h-64 flex items-end justify-between gap-2 border-b border-gray-100 pb-4">
                  {[40, 60, 45, 80, 55, 90, 75].map((height, i) => (
                    <div key={i} className="w-full bg-purple bg-opacity-20 rounded-t-sm hover:bg-opacity-40 transition-colors relative group" style={{ height: `${height}%` }}>
                      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-dark-purple text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        ₱{height * 1000}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-400 font-medium">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
                <h3 className="font-lilita text-xl text-dark-purple mb-4">Top Artists</h3>
                <div className="flex-1 flex flex-col justify-center space-y-4">
                  {['Creative Studio', 'Digital Dreams', 'Minimalist Co'].map((name, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple to-light-purple flex items-center justify-center text-white font-bold">
                        #{i + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-dark-purple">{name}</h4>
                        <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                          <div className="bg-purple h-1.5 rounded-full" style={{ width: `${100 - (i * 20)}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-lilita text-xl text-dark-purple">User Management</h3>
              <input type="text" placeholder="Search users..." className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-lilita text-gray-600">Name</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Email</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Role</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Joined</th>
                    <th className="px-6 py-4 font-lilita text-gray-600 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentUsers.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-dark-purple">{u.name}</td>
                      <td className="px-6 py-4 text-gray-500">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                          u.role === 'artist' ? 'bg-light-purple text-white' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">{u.joinDate}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-purple hover:text-dark-purple font-medium text-sm">Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-lilita text-xl text-dark-purple">Recent Orders</h3>
              <input type="text" placeholder="Search orders..." className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-lilita text-gray-600">Order ID</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Customer</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Total</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Status</th>
                    <th className="px-6 py-4 font-lilita text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentOrders.map(o => (
                    <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-purple">{o.id}</td>
                      <td className="px-6 py-4 text-dark-purple">{o.customer}</td>
                      <td className="px-6 py-4 font-bold">{o.total}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                          o.status === 'Delivered' ? 'bg-green-100 text-green-700' : 
                          o.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">{o.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
