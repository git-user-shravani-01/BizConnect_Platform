module.exports = {
  stats: {
    users: { value: 12458, growth: "12.5%" },
    businesses: { value: 6782, growth: "10.3%" },
    services: { value: 14326, growth: "8.6%" },
    products: { value: 9815, growth: "9.7%" },
    enquiries: { value: 18723, growth: "15.8%" },
    reviews: { value: 8954, growth: "11.2%" },
  },

  overview: [
    { label: "18 May", users: 2800, businesses: 7000, enquiries: 11800 },
    { label: "20 May", users: 3600, businesses: 8000, enquiries: 13000 },
    { label: "22 May", users: 2900, businesses: 6500, enquiries: 12000 },
    { label: "25 May", users: 4200, businesses: 8200, enquiries: 14000 },
    { label: "27 May", users: 5000, businesses: 9300, enquiries: 16500 },
    { label: "29 May", users: 3700, businesses: 7800, enquiries: 14000 },
    { label: "01 Jun", users: 4600, businesses: 8800, enquiries: 15700 },
    { label: "03 Jun", users: 5200, businesses: 10100, enquiries: 17800 },
    { label: "05 Jun", users: 3900, businesses: 7600, enquiries: 14000 },
    { label: "08 Jun", users: 5000, businesses: 9300, enquiries: 16500 },
    { label: "10 Jun", users: 5700, businesses: 10800, enquiries: 17600 },
    { label: "13 Jun", users: 4800, businesses: 9000, enquiries: 15500 },
    { label: "15 Jun", users: 7300, businesses: 13000, enquiries: 19800 },
    { label: "17 Jun", users: 9000, businesses: 15800, enquiries: 23000 },
  ],

  businessesByCategory: [
    { name: "Home Services", value: 1560, percent: 23 },
    { name: "Health & Wellness", value: 1245, percent: 18 },
    { name: "Automotive", value: 1120, percent: 16 },
    { name: "Education", value: 980, percent: 14 },
    { name: "Retail", value: 750, percent: 11 },
    { name: "Others", value: 1127, percent: 18 },
  ],

  recentActivity: [
    {
      title: "New business registered",
      description: "Shine Car Care",
      time: "2 mins ago",
    },
    {
      title: "New user registered",
      description: "Rahul Verma",
      time: "5 mins ago",
    },
    {
      title: "New enquiry received",
      description: "ID #ENQ-18723",
      time: "8 mins ago",
    },
    {
      title: "New review submitted",
      description: "By Priya Sharma",
      time: "12 mins ago",
    },
    {
      title: "New offer created",
      description: "Flat 20% off on Home Cleaning",
      time: "18 mins ago",
    },
  ],

  recentEnquiries: [
    {
      id: "ENQ-18723",
      name: "Amit Kumar",
      type: "Service",
      category: "Home Services",
      business: "CleanNest Solutions",
      date: "17 Jun 2025",
      status: "New",
    },
    {
      id: "ENQ-18722",
      name: "Neha Patil",
      type: "Product",
      category: "Electronics",
      business: "TechHub India",
      date: "17 Jun 2025",
      status: "In Progress",
    },
    {
      id: "ENQ-18721",
      name: "Rohit Singh",
      type: "Business",
      category: "Education",
      business: "Excel Coaching",
      date: "16 Jun 2025",
      status: "Replied",
    },
    {
      id: "ENQ-18720",
      name: "Sneha Joshi",
      type: "Service",
      category: "Beauty & Wellness",
      business: "Glow Beauty Studio",
      date: "16 Jun 2025",
      status: "Closed",
    },
    {
      id: "ENQ-18719",
      name: "Vikram Reddy",
      type: "Product",
      category: "Furniture",
      business: "Royal Furniture",
      date: "15 Jun 2025",
      status: "New",
    },
  ],

  systemOverview: {
    revenue: { value: "₹ 4,58,230", growth: "13.6%" },
    subscriptions: { value: "1,243", growth: "10.7%" },
    businesses: { value: "5,643", growth: "9.2%" },
    visits: { value: "1,28,947", growth: "12.7%" },
  },
};
