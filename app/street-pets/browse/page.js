"use client";
import { SessionProvider } from "next-auth/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Dog, MapPin, Phone, Mail, Heart, Search, Filter, Plus, Eye, Edit, Trash2,
  Calendar, Info, AlertCircle, CheckCircle, X, User, PawPrint, Activity,
  Home, ChevronRight, ArrowLeft
} from "lucide-react";

export default function BrowseStreetDogsPage() {
  return (
    <SessionProvider>
      <BrowseStreetDogsContent />
    </SessionProvider>
  );
}

function BrowseStreetDogsContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [streetDogs, setStreetDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [selectedDog, setSelectedDog] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [contactInfo, setContactInfo] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchStreetDogs();
  }, [locationFilter, genderFilter, sizeFilter]);

  const fetchStreetDogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (locationFilter && locationFilter !== 'all') params.append('location', locationFilter);
      if (genderFilter && genderFilter !== 'all') params.append('gender', genderFilter);
      if (sizeFilter && sizeFilter !== 'all') params.append('size', sizeFilter);
      params.append('status', 'Available');

      const response = await fetch(`/api/street-pets?${params.toString()}`);
      const data = await response.json();

      console.log('Fetched street pets:', data); // Debug log

      if (data.success) {
        setStreetDogs(data.streetPets || []);
        console.log('Total pets:', data.streetPets?.length); // Debug log
        if (data.streetPets && data.streetPets.length > 0) {
          console.log('First pet images:', data.streetPets[0].images); // Debug log
        }
      } else {
        console.error('API error:', data.error);
      }
    } catch (error) {
      console.error('Error fetching street dogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const revealContact = async (petId) => {
    if (!session) {
      alert('Please login to view contact information');
      router.push('/login');
      return;
    }

    // Debug: Log session data
    console.log('Session Data:', session);
    console.log('User Role:', session?.user?.role);

    try {
      const response = await fetch('/api/street-pets/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ petId })
      });

      const data = await response.json();

      if (data.success) {
        setContactInfo(data.contactInfo);
        setShowContactInfo(true);
      } else {
        setErrorMessage(data.error || 'Failed to get contact information');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Error revealing contact:', error);
      setErrorMessage('An error occurred while retrieving contact');
      setShowErrorModal(true);
    }
  };

  const confirmDelete = (petId, petName) => {
    setPetToDelete({ id: petId, name: petName });
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!petToDelete) return;

    try {
      const petId = petToDelete.id;
      const response = await fetch(`/api/street-pets/${petId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        setShowDeleteConfirm(false);
        setPetToDelete(null);
        setShowDetailsModal(false);
        setSuccessMessage('Pet listing deleted successfully! 🗑️');
        setShowSuccessModal(true);
        fetchStreetDogs();
      } else {
        setErrorMessage(data.error || 'Failed to delete listing');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Error deleting street dog:', error);
      setErrorMessage('An error occurred while deleting the listing');
      setShowErrorModal(true);
    }
  };

  const filteredDogs = streetDogs.filter(dog =>
    dog.petName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dog.dogName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dog.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dog.breed?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dog.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-gray-900">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-sm mb-4">
            <Link href="/" className="hover:underline flex items-center">
              <Home className="h-4 w-4 mr-1" />
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/street-pets" className="hover:underline">
              Street Pets
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span>Browse</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-2 sm:mb-3 font-['Poppins'] flex items-center">
                <div className="bg-white/20 backdrop-blur-sm p-2 sm:p-3 rounded-xl mr-3 sm:mr-4">
                  <PawPrint className="h-7 w-7 sm:h-9 sm:w-9 md:h-10 md:w-10 text-white" />
                </div>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-yellow-50 to-white">
                  Browse Street Pets
                </span>
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-yellow-100 font-semibold">
                🐾 {filteredDogs.length} precious pet{filteredDogs.length !== 1 ? 's' : ''} waiting for love
              </p>
            </div>

            <div className="flex gap-3">
              <Link
                href="/street-pets"
                className="flex items-center space-x-2 bg-white text-amber-600 hover:bg-yellow-50 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl transition-all text-sm sm:text-base font-semibold shadow-lg hover:shadow-xl touch-manipulation min-h-[44px]"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="hidden sm:inline">Back</span>
              </Link>
              
              {session && (
                <Link
                  href="/street-pets/add"
                  className="flex items-center space-x-2 bg-white text-amber-600 px-4 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl touch-manipulation min-h-[44px]"
                >
                  <Plus className="h-5 w-5" />
                  <span>Post a Pet</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-5 md:p-6 mb-6 sm:mb-8">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, location, breed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-4 py-3 sm:py-4 border-2 border-amber-200 rounded-xl sm:rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation bg-white"
              />
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="px-3 sm:px-4 py-3 border-2 border-amber-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation min-h-[44px] bg-white font-medium"
              >
                <option value="all">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Unknown">Unknown</option>
              </select>

              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="px-3 sm:px-4 py-3 border-2 border-amber-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation min-h-[44px] bg-white font-medium"
              >
                <option value="all">All Sizes</option>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
                <option value="Extra Large">Extra Large</option>
              </select>

              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-3 sm:px-4 py-3 border-2 border-amber-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-sm sm:text-base touch-manipulation min-h-[44px] bg-white font-medium"
              >
                <option value="all">All Locations</option>
                <option value="Colombo">Colombo</option>
                <option value="Kandy">Kandy</option>
                <option value="Galle">Galle</option>
                <option value="Jaffna">Jaffna</option>
                <option value="Negombo">Negombo</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Street Dogs Grid */}
        {loading ? (
          <div className="text-center py-12 sm:py-16">
            <div className="inline-block animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-[#6D9886]"></div>
            <p className="mt-4 text-gray-600 text-sm sm:text-base">Loading street pets...</p>
          </div>
        ) : filteredDogs.length === 0 ? (
          <div className="text-center py-12 sm:py-16 bg-white rounded-xl sm:rounded-2xl shadow-lg">
            <Dog className="h-16 w-16 sm:h-20 sm:w-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No street pets found</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-6">
              {searchTerm || locationFilter !== 'all' || genderFilter !== 'all' || sizeFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Be the first to post a street pet listing!'}
            </p>
            {session && (
              <Link
                href="/street-pets/add"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-6 py-3 rounded-xl hover:shadow-xl transition-all font-semibold"
              >
                <Plus className="h-5 w-5" />
                <span>Post a Street Pet</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
            {filteredDogs.map((dog) => (
              <div
                key={dog._id}
                className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group"
              >
                {/* Dog Image */}
                <div className="relative h-48 sm:h-56 md:h-64 bg-gray-200 overflow-hidden">
                  {dog.images && dog.images.length > 0 ? (
                    <Image
                      src={dog.images[0].cloudinaryUrl}
                      alt={dog.petName || dog.dogName}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                      <Dog className="h-16 w-16 sm:h-20 sm:w-20 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Views Badge */}
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs sm:text-sm flex items-center space-x-1">
                    <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>{dog.views}</span>
                  </div>

                </div>

                {/* Pet Info */}
                <div className="p-4 sm:p-5 md:p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 truncate font-['Poppins']">
                        {dog.petName || dog.dogName}
                      </h3>
                      <p className="text-sm text-gray-600 font-['Roboto'] truncate">{dog.breed}</p>
                    </div>
                    {session && dog.postedBy && session.user.id === (dog.postedBy.userId?._id?.toString() || dog.postedBy.userId?.toString() || dog.postedBy.userId) && (
                      <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ml-2">
                        Your Post
                      </span>
                    )}
                    {session && (session.user?.role === 'admin' || session.user?.role === 'superAdmin') && (
                      <span className="bg-purple-100 text-purple-800 text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap ml-2">
                        {session.user?.role === 'admin' ? 'Admin' : 'Super Admin'}
                      </span>
                    )}
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span className="font-semibold">Gender:</span>
                      <span>{dog.gender}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span className="font-semibold">Size:</span>
                      <span>{dog.size}</span>
                    </div>
                    {dog.age && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <span className="font-semibold">Age:</span>
                        <span>{dog.age}</span>
                      </div>
                    )}
                    {dog.color && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <span className="font-semibold">Color:</span>
                        <span className="truncate">{dog.color}</span>
                      </div>
                    )}
                  </div>

                  {/* Location */}
                  <div className="flex items-center space-x-2 text-sm text-gray-700 mb-3 pb-3 border-b">
                    <MapPin className="h-4 w-4 text-[#6D9886] flex-shrink-0" />
                    <span className="truncate">{dog.location}</span>
                  </div>

                  {/* Description Preview */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {dog.description}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedDog(dog);
                        setShowDetailsModal(true);
                        setShowContactInfo(false);
                        setContactInfo(null);
                      }}
                      className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 text-white py-2.5 sm:py-3 rounded-lg sm:rounded-xl hover:shadow-lg transition-all font-semibold text-sm sm:text-base touch-manipulation min-h-[44px]"
                    >
                      View Details
                    </button>
                    
                    {session && (session.user?.role === 'admin' || session.user?.role === 'superAdmin' || (dog.postedBy && session.user.id === (dog.postedBy.userId?._id?.toString() || dog.postedBy.userId?.toString() || dog.postedBy.userId))) && (
                      <Link
                        href={`/street-pets/edit/${dog._id}`}
                        className="bg-blue-600 text-white p-2.5 sm:p-3 rounded-lg sm:rounded-xl hover:bg-blue-700 transition-all touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center"
                      >
                        <Edit className="h-4 w-4 sm:h-5 sm:w-5" />
                      </Link>
                    )}
                  </div>

                  {/* Posted Info */}
                  <div className="mt-3 pt-3 border-t text-xs text-gray-500 flex items-center justify-between">
                    <span className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(dog.postedAt).toLocaleDateString()}
                    </span>
                    <span className="truncate ml-2">By {dog.postedBy.name}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pet Details Modal */}
      {showDetailsModal && selectedDog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl max-w-3xl w-full max-h-[95vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b z-10 p-4 sm:p-5 md:p-6 flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 font-['Poppins'] truncate flex-1 mr-4">
                {selectedDog.petName || selectedDog.dogName}
              </h2>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedDog(null);
                  setShowContactInfo(false);
                  setContactInfo(null);
                }}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 touch-manipulation min-h-[44px] min-w-[44px] flex items-center justify-center flex-shrink-0"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-4 sm:p-5 md:p-6">
              {/* Images Gallery */}
              {selectedDog.images && selectedDog.images.length > 0 && (
                <div className="mb-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {selectedDog.images.map((image, index) => (
                      <div key={index} className="relative h-48 sm:h-56 md:h-64 rounded-xl overflow-hidden">
                        <Image
                          src={image.cloudinaryUrl}
                          alt={`${selectedDog.petName || selectedDog.dogName} - Image ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pet Details */}
              <div className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <Info className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                    <div>
                      <p className="text-sm text-gray-600">Breed</p>
                      <p className="font-semibold">{selectedDog.breed}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Gender</p>
                      <p className="font-semibold">{selectedDog.gender}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Size</p>
                      <p className="font-semibold">{selectedDog.size}</p>
                    </div>
                    {selectedDog.age && (
                      <div>
                        <p className="text-sm text-gray-600">Age</p>
                        <p className="font-semibold">{selectedDog.age}</p>
                      </div>
                    )}
                    {selectedDog.color && (
                      <div>
                        <p className="text-sm text-gray-600">Color</p>
                        <p className="font-semibold">{selectedDog.color}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-gray-600">Location</p>
                      <p className="font-semibold flex items-center">
                        <MapPin className="h-4 w-4 mr-1 text-[#6D9886]" />
                        {selectedDog.location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">About {selectedDog.petName || selectedDog.dogName}</h3>
                  <div className="space-y-3">
                    <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl">
                      {selectedDog.description}
                    </p>
                    {selectedDog.specialNeeds && (
                      <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded">
                        <p className="text-sm font-semibold text-orange-800 mb-1">⚠️ Special Needs:</p>
                        <p className="text-sm text-orange-700">{selectedDog.specialNeeds}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Posted By */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <User className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Posted By
                  </h3>
                  <div className="bg-gray-50 p-4 rounded-xl space-y-2">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-semibold">{selectedDog.postedBy?.name || 'Anonymous'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600 text-sm">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>Posted on {new Date(selectedDog.postedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <Phone className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Contact Information
                  </h3>
                  
                  {!showContactInfo ? (
                    <button
                      onClick={() => revealContact(selectedDog._id)}
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-xl hover:shadow-xl transition-all font-bold text-sm sm:text-base touch-manipulation"
                    >
                      {session ? 'Click to Reveal Contact Info' : 'Login to View Contact Info'}
                    </button>
                  ) : contactInfo ? (
                    <div className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 p-4 sm:p-5 rounded-xl space-y-3">
                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5 text-green-700" />
                        <div>
                          <p className="text-sm text-gray-600">Posted by</p>
                          <p className="font-semibold text-gray-900">{contactInfo.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="h-5 w-5 text-green-700" />
                        <div>
                          <p className="text-sm text-gray-600">Phone</p>
                          <a href={`tel:${contactInfo.phone}`} className="font-semibold text-[#6D9886] hover:underline">
                            {contactInfo.phone}
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Mail className="h-5 w-5 text-green-700" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-600">Email</p>
                          <a href={`mailto:${contactInfo.email}`} className="font-semibold text-[#6D9886] hover:underline truncate block">
                            {contactInfo.email}
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Edit/Delete Buttons for Owner or Admin */}
                {session && (session.user?.role === 'admin' || session.user?.role === 'superAdmin' || (selectedDog.postedBy && session.user.id === (selectedDog.postedBy.userId?._id?.toString() || selectedDog.postedBy.userId?.toString() || selectedDog.postedBy.userId))) && (
                  <div className="flex gap-3">
                    <Link
                      href={`/street-pets/edit/${selectedDog._id}`}
                      className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-all font-semibold flex items-center justify-center space-x-2 touch-manipulation min-h-[48px]"
                    >
                      <Edit className="h-5 w-5" />
                      <span>Edit Listing</span>
                    </Link>
                    <button
                      onClick={() => confirmDelete(selectedDog._id, selectedDog.petName || selectedDog.dogName)}
                      className="flex-1 bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 hover:shadow-lg transition-all font-semibold flex items-center justify-center space-x-2 touch-manipulation min-h-[48px]"
                    >
                      <Trash2 className="h-5 w-5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}

                {/* Disclaimer */}
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                    <div className="ml-3">
                      <p className="text-sm text-yellow-800">
                        <strong>Please Note:</strong> This is a community listing. City Pet Animal Hospital 
                        is not responsible for the adoption process. Please verify all information and 
                        meet in a safe public place.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Professional Delete Confirmation Modal */}
      {showDeleteConfirm && petToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[70] p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl transform transition-all animate-scaleIn">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-5 rounded-t-3xl">
              <div className="flex items-center justify-center">
                <div className="bg-white/20 p-3 rounded-full">
                  <AlertCircle className="h-10 w-10 text-white" />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">
                Delete Pet Listing?
              </h3>
              <p className="text-gray-600 mb-2">
                Are you sure you want to delete
              </p>
              <p className="text-xl font-bold text-gray-900 mb-4">
                "{petToDelete.name}"?
              </p>
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-red-800 font-semibold">
                  ⚠️ This action cannot be undone!
                </p>
                <p className="text-xs text-red-600 mt-1">
                  All photos and information will be permanently deleted.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setPetToDelete(null);
                  }}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-all font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl hover:shadow-xl transition-all font-bold"
                >
                  Delete Forever
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all animate-in fade-in zoom-in duration-300">
            {/* Success Icon */}
            <div className="flex justify-center pt-8">
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-full p-6 shadow-lg">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">
                Success!
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                {successMessage}
              </p>

              {/* OK Button */}
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl hover:shadow-xl transition-all font-bold text-lg"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all animate-in fade-in zoom-in duration-300">
            {/* Error Icon */}
            <div className="flex justify-center pt-8">
              <div className="bg-gradient-to-br from-red-400 to-red-500 rounded-full p-6 shadow-lg">
                <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">
                Oops!
              </h3>
              <p className="text-gray-600 text-lg mb-6">
                {errorMessage}
              </p>

              {/* OK Button */}
              <button
                onClick={() => setShowErrorModal(false)}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl hover:shadow-xl transition-all font-bold text-lg"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

