import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface Package {
  _id: string;
  name: string;
  description: string;
  location: string;
  price: number;
  duration: string;
  image: string;
  highlights: string[];
  category: string;
  rating: number;
}

interface Booking {
  _id: string;
  userId: string;
  packageId: Package;
  customerName: string;
  customerEmail: string;
  phone: string;
  travelDate: string;
  travelersCount: number;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  specialRequests?: string;
  createdAt: string;
}

interface BookingContextType {
  packages: Package[];
  bookings: Booking[];
  loading: boolean;
  fetchPackages: (filters?: any) => Promise<void>;
  fetchUserBookings: () => Promise<void>;
  createBooking: (bookingData: any) => Promise<boolean>;
  cancelBooking: (bookingId: string) => Promise<boolean>;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};

interface BookingProviderProps {
  children: ReactNode;
}

export const BookingProvider: React.FC<BookingProviderProps> = ({ children }) => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();

  const API_URL = 'http://localhost:5000/api';

  const fetchPackages = async (filters?: any) => {
    try {
      setLoading(true);
      let url = `${API_URL}/packages`;

            if (filters) {
        const params = new URLSearchParams();
        Object.keys(filters).forEach(key => {
          if (filters[key]) params.append(key, filters[key]);
        });
        if (params.toString()) url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (response.ok) {
        setPackages(data);
      } else {
        toast.error('Failed to fetch packages');
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    if (!user || !token) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/bookings/user/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setBookings(data);
      } else {
        toast.error('Failed to fetch bookings');
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (bookingData: any): Promise<boolean> => {
    if (!token) {
      toast.error('Please login to book a package');
      return false;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookingData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Booking created successfully!');
        await fetchUserBookings(); // Refresh bookings
        return true;
      } else {
        toast.error(data.message || 'Booking failed');
        return false;
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId: string): Promise<boolean> => {
    if (!token) return false;

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Booking cancelled successfully!');
        await fetchUserBookings(); // Refresh bookings
        return true;
      } else {
        toast.error(data.message || 'Cancellation failed');
        return false;
      }
    } catch (error) {
      toast.error('Network error. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserBookings();
    }
  }, [user, token]);

  const value = {
    packages,
    bookings,
    loading,
    fetchPackages,
    fetchUserBookings,
    createBooking,
    cancelBooking,
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};