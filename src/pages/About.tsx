import { Users, Award, Globe, Heart, MapPin, Phone, Mail, Clock } from "lucide-react";

const About = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">About Us</h1>
          <p className="text-lg">
            Learn more about our mission, values, and the team behind TourismPro.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-gray-700 text-lg">
            At TourismPro, we aim to connect travelers with unique destinations, offering unforgettable experiences while supporting local communities.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-100">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4">
          <div className="flex flex-col items-center">
            <Users className="h-10 w-10 text-blue-600 mb-2" />
            <h3 className="text-xl font-semibold">50K+ Travelers</h3>
          </div>
          <div className="flex flex-col items-center">
            <Award className="h-10 w-10 text-green-600 mb-2" />
            <h3 className="text-xl font-semibold">Best Service</h3>
          </div>
          <div className="flex flex-col items-center">
            <Globe className="h-10 w-10 text-yellow-600 mb-2" />
            <h3 className="text-xl font-semibold">30+ Countries</h3>
          </div>
          <div className="flex flex-col items-center">
            <Heart className="h-10 w-10 text-red-600 mb-2" />
            <h3 className="text-xl font-semibold">Loved by Users</h3>
          </div>
        </div>
      </section>

      {/* ✅ Contact Info Section (Newly Added) */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Contact Us</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col items-center">
              <MapPin className="h-8 w-8 text-blue-600 mb-2" />
              <p className="text-gray-600">123 Main Street, Mumbai</p>
            </div>
            <div className="flex flex-col items-center">
              <Phone className="h-8 w-8 text-green-600 mb-2" />
              <p className="text-gray-600">+91 98765 43210</p>
            </div>
            <div className="flex flex-col items-center">
              <Mail className="h-8 w-8 text-red-600 mb-2" />
              <p className="text-gray-600">info@tourismpro.com</p>
            </div>
            <div className="flex flex-col items-center">
              <Clock className="h-8 w-8 text-yellow-600 mb-2" />
              <p className="text-gray-600">Mon - Fri: 9 AM - 6 PM</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
