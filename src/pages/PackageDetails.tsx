import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import BookingForm from '../components/BookingForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { MapPin, Clock, Star, Check, ArrowLeft, IndianRupee } from 'lucide-react';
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

const PackageDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [packageData, setPackageData] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);

  const API_BASE_URL = 'http://localhost:5000/api';

  useEffect(() => {
    const fetchPackage = async () => {
      if (!id) return;
      
      try {
        const response = await fetch(`${API_BASE_URL}/packages/${id}`);
        const data = await response.json();
        
        if (response.ok) {
          setPackageData(data);
        } else {
          toast.error('Package not found');
          navigate('/packages');
        }
      } catch (error) {
        toast.error('Error loading package details');
        navigate('/packages');
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [id, navigate]);

  const handleBookingSuccess = () => {
    setShowBookingForm(false);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <LoadingSpinner size="large" text="Loading package details..." />
      </div>
    );
  }

  if (!packageData) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Package Not Found</h2>
          <button
            onClick={() => navigate('/packages')}
            className="text-blue-600 hover:text-blue-700"
          >
            Back to Packages
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/packages')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Packages
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Package Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Hero Image */}
              <div className="relative h-64 sm:h-80">
                <img
                  src={packageData.image}
                  alt={packageData.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {packageData.category}
                  </span>
                </div>
                <div className="absolute top-4 right-4 bg-white rounded-full px-3 py-1 flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-medium">{packageData.rating}</span>
                </div>
              </div>

              {/* Package Info */}
              <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{packageData.name}</h1>
                
                <div className="flex flex-wrap items-center gap-6 mb-6 text-gray-600">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    <span>{packageData.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    <span>{packageData.duration}</span>
                  </div>
                  <div className="flex items-center">
                    <IndianRupee className="h-5 w-5 mr-2 text-green-600" />
                    <span className="text-2xl font-bold text-green-600">
                      {packageData.price.toLocaleString()}
                    </span>
                    <span className="text-gray-500 ml-1">/person</span>
                  </div>
                </div>

                <div className="prose max-w-none mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
                  <p className="text-gray-600 leading-relaxed">{packageData.description}</p>
                </div>

                {/* Highlights */}
                {packageData.highlights && packageData.highlights.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Package Highlights</h2>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {packageData.highlights.map((highlight, index) => (
                        <div key={index} className="flex items-start">
                          <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-600">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Section */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {showBookingForm ? (
                <BookingForm
                  package={packageData}
                  onSuccess={handleBookingSuccess}
                />
              ) : (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      ₹{packageData.price.toLocaleString()}
                    </div>
                    <p className="text-gray-600">per person</p>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Duration</span>
                      <span className="font-medium">{packageData.duration}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Location</span>
                      <span className="font-medium">{packageData.location}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-600">Category</span>
                      <span className="font-medium">{packageData.category}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-gray-600">Rating</span>
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                        <span className="font-medium">{packageData.rating}</span>
                      </div>
                    </div>
                  </div>

                  {user ? (
                    <button
                      onClick={() => setShowBookingForm(true)}
                      className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 font-semibold"
                    >
                      Book This Package
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-center text-gray-600 text-sm">
                        Please login to book this package
                      </p>
                      <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold"
                      >
                        Login to Book
                      </button>
                    </div>
                  )}

                  <div className="mt-4 text-center">
                    <p className="text-xs text-gray-500">
                      Free cancellation up to 24 hours before departure
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetails;