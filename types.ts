// types.ts

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface User {
  id: string;
  username: string;
  email: string; // Added email for Firebase Authentication
  role: 'supervisor' | 'salesRep' | 'admin';
  name: string;
  supervisorId?: string; // If user is a sales rep
  region?: string;
}

export enum AuthStatus {
  Loading = 'loading',
  Authenticated = 'authenticated',
  Unauthenticated = 'unauthenticated',
}

export interface Supervisor {
  id: string;
  name: string;
  region: string;
}

export interface SalesRep {
  id: string;
  supervisorId: string;
  name: string;
  region: string;
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  location?: LatLng;
  phone: string;
  photoUrl?: string; // Added customer photo URL
}

export enum VisitType {
  Planned = 'Planned',
  Actual = 'Actual',
}

export interface Visit {
  id: string;
  supervisorId: string;
  salesRepId: string;
  customerId: string;
  type: VisitType;
  date: string; // ISO date string (YYYY-MM-DD)
  location?: LatLng; // Added to support general location data for visits, especially in mock data.
  
  // Details for actual/completed visits
  checkInLocation?: LatLng;
  checkInTime?: string; // ISO datetime string
  checkOutLocation?: LatLng;
  checkOutTime?: string; // ISO datetime string
  
  notes?: string;
  planogramPhotoUrl?: string; // URL to the uploaded planogram image
  
  // AI-related fields
  planogramComplianceScore?: number; // e.g., 0-100
  aiFeedback?: string; // AI-generated feedback on planogram or visit
  
  isCompleted?: boolean; // For planned visits, marks if actual visit occurred, for actual visits means it's finalized
}

export interface KpiData {
  supervisorId: string;
  supervisorName: string;
  visitsCompleted: number;
  totalPlannedVisits: number;
  newCustomersAdded: number;
  dailyVisitRate: number; // Avg visits per day
  onTimeExecutionPercentage?: number; // New KPI
  planogramAccuracyPercentage?: number; // New KPI
}

export interface AgentLocation {
  id: string;
  name: string;
  type: 'supervisor' | 'salesRep';
  currentLocation: LatLng;
  lastUpdated: string; // ISO datetime string
  visitsCompletedToday?: number;
  routeCompliancePercentage?: number; // For highlighting on map
}

export interface AIInsight {
  id: string;
  title: string;
  content: string;
  timestamp: string;
}

export enum View {
  Login = 'Login',
  Dashboard = 'Dashboard',
  Visits = 'Visits',
  VisitDetails = 'VisitDetails', // Added for individual visit view
  Customers = 'Customers',
  Supervisors = 'Supervisors',
  LiveMap = 'LiveMap', // New view for live tracking
  AddVisit = 'AddVisit',
  AddCustomer = 'AddCustomer',
  SupervisorDashboard = 'SupervisorDashboard', // New view for supervisor-specific dashboard
  AdminPanel = 'AdminPanel', // New view for admin control panel
}

export interface ChartDataPoint {
  name: string;
  value: number;
}