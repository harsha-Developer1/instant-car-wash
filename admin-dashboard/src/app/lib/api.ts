export interface Booking {
  id: string;
  customerName: string;
  partnerName: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  amount: number;
  time: string;
  vehicle: string;
}

export interface DashboardStats {
  revenue: number;
  bookings: number;
  partners: number;
  avgRating: number;
  weeklyRevenue: { day: string; value: number }[];
  recentBookings: Booking[];
}

export const mockStats: DashboardStats = {
  revenue: 8439.50,
  bookings: 342,
  partners: 48,
  avgRating: 4.85,
  weeklyRevenue: [
    { day: 'Mon', value: 850 },
    { day: 'Tue', value: 1200 },
    { day: 'Wed', value: 980 },
    { day: 'Thu', value: 1400 },
    { day: 'Fri', value: 1750 },
    { day: 'Sat', value: 2300 },
    { day: 'Sun', value: 1958 }
  ],
  recentBookings: [
    {
      id: 'B001',
      customerName: 'Aditya Sharma',
      partnerName: 'Vikram Singh',
      status: 'IN_PROGRESS',
      amount: 25.00,
      time: '10 Mins Ago',
      vehicle: 'Honda City (Black)'
    },
    {
      id: 'B002',
      customerName: 'Priya Patel',
      partnerName: null,
      status: 'PENDING',
      amount: 18.50,
      time: '15 Mins Ago',
      vehicle: 'Hyundai i20 (White)'
    },
    {
      id: 'B003',
      customerName: 'Rajesh Kumar',
      partnerName: 'Amit Verma',
      status: 'COMPLETED',
      amount: 45.00,
      time: '1 Hour Ago',
      vehicle: 'BMW X3 (Blue)'
    },
    {
      id: 'B004',
      customerName: 'Sneha Reddy',
      partnerName: 'Vikram Singh',
      status: 'COMPLETED',
      amount: 30.00,
      time: '3 Hours Ago',
      vehicle: 'Maruti Swift (Red)'
    },
    {
      id: 'B005',
      customerName: 'Karan Malhotra',
      partnerName: null,
      status: 'CANCELLED',
      amount: 25.00,
      time: '5 Hours Ago',
      vehicle: 'Skoda Slavia (Grey)'
    }
  ]
};

export async function fetchDashboardStats(): Promise<DashboardStats> {
  try {
    const response = await fetch('http://localhost:4000/admin/bookings');
    if (!response.ok) throw new Error('Network response not ok');
    const bookings = await response.json();
    
    // Process backend bookings into stats
    let totalRevenue = 0;
    const recent = bookings.map((b: any) => {
      totalRevenue += b.totalAmount;
      return {
        id: b.id.substring(0, 8),
        customerName: b.customer?.name || 'Customer',
        partnerName: b.partner?.partner?.name || null,
        status: b.status,
        amount: b.totalAmount,
        time: new Date(b.createdAt).toLocaleTimeString(),
        vehicle: `${b.vehicle?.make || ''} ${b.vehicle?.model || ''}`,
      };
    });

    return {
      revenue: totalRevenue || mockStats.revenue,
      bookings: bookings.length || mockStats.bookings,
      partners: mockStats.partners, // Mock partner count
      avgRating: mockStats.avgRating,
      weeklyRevenue: mockStats.weeklyRevenue,
      recentBookings: recent.length > 0 ? recent.slice(0, 5) : mockStats.recentBookings,
    };
  } catch (error) {
    console.log('⚠️ Backend API offline, loading mock dashboard stats.');
    return mockStats;
  }
}
