"use client";

import { useState, useEffect } from 'react';
import { SessionProvider, useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import AdminProtected from '@/components/AdminProtected';
import { 
  PawPrint, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Plus,
  FileText,
  User,
  Calendar,
  AlertCircle,
  Download,
  X,
  Save,
  ChevronDown,
  ChevronUp,
  Menu,
  LogOut,
  Heart,
  Users,
  DollarSign,
  Settings,
  BarChart3,
  Activity,
  Bell
} from 'lucide-react';

export default function OwnerPetsManagement() {
  return (
    <SessionProvider>
      <AdminProtected>
        <OwnerPetsAdminPage />
      </AdminProtected>
    </SessionProvider>
  );
}

function OwnerPetsAdminPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [speciesFilter, setSpeciesFilter] = useState('all');
  const [selectedPet, setSelectedPet] = useState(null);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);
  const [showViewRecordModal, setShowViewRecordModal] = useState(false);
  const [showEditRecordModal, setShowEditRecordModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [editingPet, setEditingPet] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [addingRecord, setAddingRecord] = useState(false);
  const [updatingRecord, setUpdatingRecord] = useState(false);

  // New medical record state
  const [newRecord, setNewRecord] = useState({
    recordType: 'Checkup',
    reason: '',
    symptoms: [],
    diagnosis: '',
    treatment: '',
    prescribedMedications: [],
    vitalSigns: {
      temperature: '',
      weight: '',
      heartRate: '',
      respiratoryRate: ''
    },
    generalNotes: '',
    privateNotes: '',
    status: 'Completed',
    priority: 'Routine'
  });

  const [currentSymptom, setCurrentSymptom] = useState('');
  const [currentMedication, setCurrentMedication] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: ''
  });

  const sidebarItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: BarChart3 },
    { name: "Pet Management", href: "/admin/pets", icon: Heart },
    { name: "Pet Owner Records", href: "/admin/owner-pets", icon: PawPrint, active: true },
    { name: "Adoption Records", href: "/admin/adoption-records", icon: FileText },
    { name: "Appointments", href: "/admin/appointments", icon: Calendar },
    { name: "Records", href: "/admin/records", icon: Activity },
    { name: "Donations", href: "/admin/donations", icon: DollarSign },
    { name: "Users & Staff", href: "/admin/users", icon: Users },
    { name: "Settings", href: "/admin/settings", icon: Settings },
  ];

  useEffect(() => {
    fetchAllPets();
  }, [statusFilter, speciesFilter]);

  useEffect(() => {
    if (selectedPet) {
      fetchPetMedicalRecords(selectedPet._id);
    }
  }, [selectedPet]);

  const fetchAllPets = async () => {
    try {
      setLoading(true);
      const url = new URL('/api/owner-pets', window.location.origin);
      if (statusFilter !== 'all') {
        url.searchParams.append('status', statusFilter);
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        let filteredPets = data.pets;
        
        if (speciesFilter !== 'all') {
          filteredPets = filteredPets.filter(pet => pet.species === speciesFilter);
        }
        
        if (searchTerm) {
          filteredPets = filteredPets.filter(pet =>
            pet.petName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pet.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pet.ownerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pet.breed.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
        
        setPets(filteredPets);
      } else {
        setError(data.error || 'Failed to fetch pets');
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
      setError('Failed to load pets');
    } finally {
      setLoading(false);
    }
  };

  const fetchPetMedicalRecords = async (petId) => {
    try {
      const response = await fetch(`/api/owner-pet-medical-records?ownerPetId=${petId}`);
      const data = await response.json();

      if (data.success) {
        setMedicalRecords(data.records);
      }
    } catch (error) {
      console.error('Error fetching medical records:', error);
    }
  };

  const handleViewDetails = (pet) => {
    setSelectedPet(pet);
    setShowViewModal(true);
  };

  const handleEditPet = (pet) => {
    setEditingPet({ ...pet });
    setShowEditModal(true);
  };

  const handleViewRecord = (record) => {
    setViewingRecord(record);
    setShowViewRecordModal(true);
  };

  const handleEditRecord = (record) => {
    setEditingRecord({ ...record });
    setShowEditRecordModal(true);
  };

  const handleUpdatePet = async () => {
    try {
      const response = await fetch(`/api/owner-pets/${editingPet._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPet)
      });

      const data = await response.json();

      if (data.success) {
        alert('Pet updated successfully');
        setShowEditModal(false);
        fetchAllPets();
        if (selectedPet?._id === editingPet._id) {
          setSelectedPet(editingPet);
        }
      } else {
        alert(data.error || 'Failed to update pet');
      }
    } catch (error) {
      console.error('Error updating pet:', error);
      alert('Failed to update pet');
    }
  };

  const handleUpdateRecord = async () => {
    try {
      setUpdatingRecord(true);
      const response = await fetch(`/api/owner-pet-medical-records/${editingRecord._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordType: editingRecord.recordType,
          reason: editingRecord.reason,
          symptoms: editingRecord.symptoms,
          diagnosis: editingRecord.diagnosis,
          treatment: editingRecord.treatment,
          prescribedMedications: editingRecord.prescribedMedications,
          vitalSigns: editingRecord.vitalSigns,
          generalNotes: editingRecord.generalNotes,
          privateNotes: editingRecord.privateNotes,
          status: editingRecord.status,
          priority: editingRecord.priority
        })
      });

      const data = await response.json();

      if (data.success) {
        alert('Medical record updated successfully');
        setShowEditRecordModal(false);
        fetchPetMedicalRecords(selectedPet._id);
      } else {
        alert(data.error || 'Failed to update record');
      }
    } catch (error) {
      console.error('Error updating record:', error);
      alert('Failed to update record');
    } finally {
      setUpdatingRecord(false);
    }
  };

  const handleAddMedicalRecord = async () => {
    if (!newRecord.reason.trim()) {
      alert('Please enter a reason for this medical record');
      return;
    }

    try {
      setAddingRecord(true);
      const response = await fetch('/api/owner-pet-medical-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerPetId: selectedPet._id,
          ...newRecord,
          recordDate: new Date().toISOString()
        })
      });

      const data = await response.json();

      if (data.success) {
        alert('Medical record added successfully');
        setShowAddRecordModal(false);
        setNewRecord({
          recordType: 'Checkup',
          reason: '',
          symptoms: [],
          diagnosis: '',
          treatment: '',
          prescribedMedications: [],
          vitalSigns: { temperature: '', weight: '', heartRate: '', respiratoryRate: '' },
          generalNotes: '',
          privateNotes: '',
          status: 'Completed',
          priority: 'Routine'
        });
        fetchPetMedicalRecords(selectedPet._id);
      } else {
        alert(data.error || 'Failed to add medical record');
      }
    } catch (error) {
      console.error('Error adding medical record:', error);
      alert('Failed to add medical record');
    } finally {
      setAddingRecord(false);
    }
  };

  const handleDeletePet = async (petId) => {
    try {
      const response = await fetch(`/api/owner-pets/${petId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        alert('Pet and all associated records deleted successfully');
        setShowDeleteConfirm(null);
        fetchAllPets();
        if (selectedPet?._id === petId) {
          setSelectedPet(null);
        }
      } else {
        alert(data.error || 'Failed to delete pet');
      }
    } catch (error) {
      console.error('Error deleting pet:', error);
      alert('Failed to delete pet');
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!confirm('Are you sure you want to delete this medical record?')) {
      return;
    }

    try {
      const response = await fetch(`/api/owner-pet-medical-records/${recordId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        alert('Medical record deleted successfully');
        fetchPetMedicalRecords(selectedPet._id);
      } else {
        alert(data.error || 'Failed to delete record');
      }
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('Failed to delete record');
    }
  };

  const addSymptom = () => {
    if (currentSymptom.trim()) {
      setNewRecord(prev => ({
        ...prev,
        symptoms: [...prev.symptoms, currentSymptom.trim()]
      }));
      setCurrentSymptom('');
    }
  };

  const removeSymptom = (index) => {
    setNewRecord(prev => ({
      ...prev,
      symptoms: prev.symptoms.filter((_, i) => i !== index)
    }));
  };

  const addMedication = () => {
    if (currentMedication.name.trim() && currentMedication.dosage.trim()) {
      setNewRecord(prev => ({
        ...prev,
        prescribedMedications: [...prev.prescribedMedications, currentMedication]
      }));
      setCurrentMedication({ name: '', dosage: '', frequency: '', duration: '' });
    }
  };

  const removeMedication = (index) => {
    setNewRecord(prev => ({
      ...prev,
      prescribedMedications: prev.prescribedMedications.filter((_, i) => i !== index)
    }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportToCSV = () => {
    const headers = ['Pet Name', 'Owner Name', 'Owner Email', 'Species', 'Breed', 'Age', 'Gender', 'Status', 'Registration Date'];
    const rows = pets.map(pet => [
      pet.petName,
      pet.ownerName,
      pet.ownerEmail,
      pet.species,
      pet.breed,
      `${pet.age} ${pet.ageUnit}`,
      pet.gender,
      pet.status,
      formatDate(pet.registrationDate)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `owner-pets-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">
        {/* Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col min-h-screen`}
        >
          <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 border-b flex-shrink-0">
            <Link href="/" className="flex items-center space-x-2">
              <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886]" />
              <span className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-['Poppins']">City Pet Admin</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>

          <nav className="flex flex-col flex-1 overflow-hidden">
            <div className="px-4 sm:px-6 py-4 sm:py-6 flex-shrink-0">
              <div className="flex items-center space-x-2 sm:space-x-3 p-2 sm:p-3 bg-gradient-to-r from-green-100 to-green-50 rounded-2xl">
                <div className="relative flex-shrink-0">
                  <Image
                    src="/placeholder.svg?height=40&width=40"
                    alt="Admin Avatar"
                    width={32}
                    height={32}
                    className="rounded-full ring-2 ring-green-300 shadow-lg sm:w-10 sm:h-10"
                  />
                  <div className="absolute -bottom-1 -right-1 w-2 h-2 sm:w-3 sm:h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-[#1C1C1C] font-['Poppins'] truncate">{session?.user?.name || "Admin"}</p>
                  <p className="text-xs text-[#666666] font-['Roboto'] truncate flex items-center">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#6D9886] rounded-full mr-1 sm:mr-2 flex-shrink-0"></span>
                    <span className="truncate">Super Administrator</span>
                  </p>
                </div>
              </div>
            </div>

            <ul className="flex-1 space-y-1 sm:space-y-2 px-2 sm:px-4 overflow-y-auto">
              {sidebarItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={`group flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-2 sm:py-3 rounded-xl transition-all duration-300 min-h-[40px] sm:min-h-[48px] relative overflow-hidden ${
                        item.active 
                          ? "bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white shadow-lg transform scale-[1.02]" 
                          : "text-[#666666] hover:bg-gradient-to-r hover:from-green-100 hover:to-green-50 hover:text-[#6D9886] hover:transform hover:scale-[1.02] transition-all"
                      }`}
                    >
                      <IconComponent className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 ${
                        item.active ? "" : "group-hover:scale-110"
                      }`} />
                      <span className="text-sm sm:text-base font-['Roboto'] font-medium truncate">{item.name}</span>
                      {item.active && (
                        <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-4 sm:h-6 bg-white rounded-l-full"></div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="p-2 sm:p-4 flex-shrink-0 border-t border-gray-100">
              <button 
                onClick={() => signOut({ callbackUrl: "/" })}
                className="group flex items-center space-x-2 sm:space-x-3 w-full px-3 sm:px-4 py-2 sm:py-3 text-[#666666] hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300 min-h-[40px] sm:min-h-[48px] border border-transparent hover:border-red-200"
              >
                <LogOut className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span className="text-sm sm:text-base font-['Roboto'] font-medium">Sign Out</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {/* Top Bar */}
          <header className="bg-white shadow-sm border-b h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-[#666666] hover:text-[#6D9886]">
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <h1 className="text-lg sm:text-2xl font-bold text-[#1C1C1C] font-['Poppins']">Pet Owner Records</h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                onClick={exportToCSV}
                className="flex items-center space-x-2 px-3 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070] transition-colors text-sm"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button className="relative p-2 text-[#666666] hover:text-[#6D9886] transition-colors">
                <Bell className="h-5 w-5 sm:h-6 sm:w-6" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center">
                  {medicalRecords.length}
                </span>
              </button>
            </div>
          </header>

          {/* Dashboard Content */}
          <main className="p-4 sm:p-6">
            {loading && (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6D9886]"></div>
                <span className="ml-3 text-[#666666] font-['Roboto']">Loading owner pets data...</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-center">
                  <div className="text-red-400 mr-3">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-red-800">Error loading data</h3>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {!loading && !error && (
              <>
                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                  <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Pets</p>
                        <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{pets.length}</p>
                      </div>
                      <div className="bg-[#6D9886] bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                        <PawPrint className="h-6 w-6 sm:h-8 sm:w-8 text-[#6D9886]" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Active Pets</p>
                        <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                          {pets.filter(p => p.status === 'Active').length}
                        </p>
                      </div>
                      <div className="bg-green-500 bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                        <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-green-500" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-2">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Total Owners</p>
                        <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">
                          {new Set(pets.map(p => p.ownerId.toString())).size}
                        </p>
                      </div>
                      <div className="bg-blue-500 bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                        <Users className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in-delay-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm text-[#666666] font-['Roboto']">Medical Records</p>
                        <p className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-['Poppins']">{medicalRecords.length}</p>
                      </div>
                      <div className="bg-purple-500 bg-opacity-10 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                        <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Filters Card */}
                <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#666666]" />
                      <input
                        type="text"
                        placeholder="Search pets or owners..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    >
                      <option value="all">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Deceased">Deceased</option>
                      <option value="Transferred">Transferred</option>
                      <option value="Lost">Lost</option>
                    </select>
                    <select
                      value={speciesFilter}
                      onChange={(e) => setSpeciesFilter(e.target.value)}
                      className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    >
                      <option value="all">All Species</option>
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Rabbit">Rabbit</option>
                      <option value="Other">Other</option>
                    </select>
                    <button
                      onClick={fetchAllPets}
                      className="px-4 py-2 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white rounded-lg hover:shadow-lg transition-all font-['Roboto'] font-medium flex items-center justify-center"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Apply Filters
                    </button>
                  </div>
                </div>

                {/* Pets Table and Details */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Pets List Card */}
                  <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#6D9886] to-[#5a8070]">
                      <h2 className="text-lg sm:text-xl font-semibold text-white font-['Poppins']">
                        Registered Pets ({pets.length})
                      </h2>
                    </div>
                    <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-[#666666] uppercase font-['Roboto']">Pet</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-[#666666] uppercase font-['Roboto']">Owner</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-[#666666] uppercase font-['Roboto']">Status</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-[#666666] uppercase font-['Roboto']">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {pets.map((pet) => (
                            <tr
                              key={pet._id}
                              className={`hover:bg-gradient-to-r hover:from-green-50 hover:to-green-25 cursor-pointer transition-all ${
                                selectedPet?._id === pet._id ? 'bg-gradient-to-r from-blue-50 to-blue-25' : ''
                              }`}
                              onClick={() => setSelectedPet(pet)}
                            >
                              <td className="px-4 py-3">
                                <div>
                                  <p className="font-medium text-[#1C1C1C] font-['Poppins']">{pet.petName}</p>
                                  <p className="text-sm text-[#666666] font-['Roboto']">{pet.breed} • {pet.species}</p>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div>
                                  <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{pet.ownerName}</p>
                                  <p className="text-xs text-[#666666] font-['Roboto'] truncate max-w-[150px]">{pet.ownerEmail}</p>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold font-['Roboto'] ${
                                  pet.status === 'Active' ? 'bg-green-100 text-green-800' :
                                  pet.status === 'Deceased' ? 'bg-gray-100 text-gray-800' :
                                  'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {pet.status}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleViewDetails(pet);
                                    }}
                                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-all"
                                    title="View Details"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditPet(pet);
                                    }}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                    title="Edit"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setShowDeleteConfirm(pet._id);
                                    }}
                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Medical Records Card */}
                  <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {selectedPet ? (
                      <>
                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-[#6D9886] to-[#5a8070]">
                          <h2 className="text-lg sm:text-xl font-semibold text-white font-['Poppins']">
                            {selectedPet.petName} - Medical Records
                          </h2>
                          <p className="text-sm text-white/90 mt-1 font-['Roboto']">
                            Owner: {selectedPet.ownerName}
                          </p>
                        </div>
                        <div className="p-6 max-h-[600px] overflow-y-auto">
                          {/* Add Record Button */}
                          <button
                            onClick={() => setShowAddRecordModal(true)}
                            className="w-full mb-4 flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white rounded-xl hover:shadow-lg transition-all font-['Roboto'] font-medium"
                          >
                            <Plus className="h-5 w-5" />
                            <span>Add New Medical Record</span>
                          </button>

                          {medicalRecords.length === 0 ? (
                            <div className="text-center py-12">
                              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-3" />
                              <p className="text-[#666666] font-['Roboto']">No medical records found</p>
                              <p className="text-sm text-gray-500 mt-1 font-['Roboto']">
                                Add records to track medical history
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {medicalRecords.map((record) => (
                                <div
                                  key={record._id}
                                  className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-all"
                                >
                                  <div className="px-4 py-3 bg-gray-50">
                                    <div className="flex items-center justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-1">
                                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold font-['Roboto'] ${
                                            record.priority === 'Emergency' ? 'bg-red-100 text-red-800' :
                                            record.priority === 'Urgent' ? 'bg-orange-100 text-orange-800' :
                                            record.priority === 'Important' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-blue-100 text-blue-800'
                                          }`}>
                                            {record.recordType}
                                          </span>
                                          <span className="text-xs text-[#666666] font-['Roboto']">
                                            {formatDate(record.recordDate)}
                                          </span>
                                        </div>
                                        <p className="font-medium text-[#1C1C1C] font-['Poppins'] text-sm">{record.reason}</p>
                                      </div>
                                      <div className="flex items-center space-x-1 ml-2">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleViewRecord(record);
                                          }}
                                          className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition-all"
                                          title="View Full Details"
                                        >
                                          <Eye className="h-4 w-4" />
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditRecord(record);
                                          }}
                                          className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-all"
                                          title="Edit Record"
                                        >
                                          <Edit className="h-4 w-4" />
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteRecord(record._id);
                                          }}
                                          className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-all"
                                          title="Delete Record"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </button>
                                      </div>
                                    </div>
                                    {record.diagnosis && (
                                      <p className="text-xs text-[#666666] font-['Roboto'] mt-2 line-clamp-2">{record.diagnosis}</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="p-12 text-center">
                        <PawPrint className="h-20 w-20 text-gray-200 mx-auto mb-4" />
                        <p className="text-[#666666] font-['Roboto'] text-lg">Select a pet to view medical records</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </main>
        </div>

      {/* All Modals follow... */}
      {/* View Pet Details Modal */}
      {showViewModal && selectedPet && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#6D9886] to-[#5a8070]">
              <h2 className="text-xl font-semibold text-white font-['Poppins']">Pet & Owner Details</h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-white hover:text-gray-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {/* Owner Details */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#1C1C1C] mb-3 flex items-center font-['Poppins']">
                  <User className="h-5 w-5 mr-2 text-[#6D9886]" />
                  Owner Information
                </h3>
                <div className="bg-gradient-to-r from-gray-50 to-gray-25 rounded-xl p-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-[#666666] font-['Roboto']">Name</p>
                    <p className="font-medium text-[#1C1C1C] font-['Poppins']">{selectedPet.ownerName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#666666] font-['Roboto']">Email</p>
                    <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.ownerEmail}</p>
                  </div>
                  {selectedPet.ownerPhone && (
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Phone</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.ownerPhone}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-[#666666] font-['Roboto']">Registration Date</p>
                    <p className="font-medium text-[#1C1C1C] font-['Roboto']">{formatDate(selectedPet.registrationDate)}</p>
                  </div>
                </div>
              </div>

              {/* Pet Details */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-[#1C1C1C] mb-3 flex items-center font-['Poppins']">
                  <PawPrint className="h-5 w-5 mr-2 text-[#6D9886]" />
                  Pet Information
                </h3>
                <div className="bg-gradient-to-r from-gray-50 to-gray-25 rounded-xl p-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Name</p>
                      <p className="font-medium text-[#1C1C1C] font-['Poppins']">{selectedPet.petName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Species</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.species}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Breed</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.breed}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Age</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.age} {selectedPet.ageUnit}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Gender</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.gender}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Color</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.color || 'N/A'}</p>
                    </div>
                    {selectedPet.weight && (
                      <div>
                        <p className="text-sm text-[#666666] font-['Roboto']">Weight</p>
                        <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.weight} {selectedPet.weightUnit}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Status</p>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                        selectedPet.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {selectedPet.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Spayed/Neutered</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.isSpayedNeutered ? 'Yes' : 'No'}</p>
                    </div>
                  </div>

                  {selectedPet.microchipNumber && (
                    <div className="mb-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-[#666666] font-['Roboto']">Microchip Number</p>
                      <p className="font-medium text-[#1C1C1C] font-mono">{selectedPet.microchipNumber}</p>
                    </div>
                  )}

                  {selectedPet.medicalConditions && selectedPet.medicalConditions.length > 0 && (
                    <div className="mb-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-[#666666] mb-2 font-['Roboto']">Medical Conditions</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedPet.medicalConditions.map((condition, idx) => (
                          <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-['Roboto']">
                            {condition}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPet.allergies && selectedPet.allergies.length > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <p className="text-sm text-[#666666] mb-2 font-['Roboto']">Allergies</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedPet.allergies.map((allergy, idx) => (
                          <span key={idx} className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-['Roboto']">
                            {allergy}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Emergency Contact */}
              {selectedPet.emergencyContact && selectedPet.emergencyContact.name && (
                <div>
                  <h3 className="text-lg font-semibold text-[#1C1C1C] mb-3 flex items-center font-['Poppins']">
                    <AlertCircle className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Emergency Contact
                  </h3>
                  <div className="bg-gradient-to-r from-gray-50 to-gray-25 rounded-xl p-4 grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Name</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.emergencyContact.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Phone</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.emergencyContact.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#666666] font-['Roboto']">Relationship</p>
                      <p className="font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.emergencyContact.relationship}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-4 py-2 bg-gray-100 text-[#666666] rounded-lg hover:bg-gray-200 transition-colors font-['Roboto'] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Medical Record Modal - Enhanced */}
      {showViewRecordModal && viewingRecord && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#6D9886] to-[#5a8070]">
              <h2 className="text-xl font-semibold text-white font-['Poppins']">
                {viewingRecord.isInitialRecord ? 'Initial Pet Registration & Medical Record' : 'Medical Record Details'}
              </h2>
              <button
                onClick={() => setShowViewRecordModal(false)}
                className="text-white hover:text-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 max-h-[75vh] overflow-y-auto">
              {/* Show Complete Pet Details for Initial Record */}
              {viewingRecord.isInitialRecord && selectedPet && (
                <div className="mb-6 pb-6 border-b-2 border-gray-200">
                  <h3 className="text-lg font-semibold text-[#1C1C1C] mb-4 flex items-center font-['Poppins']">
                    <PawPrint className="h-5 w-5 mr-2 text-[#6D9886]" />
                    Complete Pet Information
                  </h3>
                  <div className="bg-gradient-to-r from-gray-50 to-gray-25 rounded-xl p-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Pet Name</p>
                        <p className="text-sm font-semibold text-[#1C1C1C] font-['Poppins']">{selectedPet.petName}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Species</p>
                        <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.species}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Breed</p>
                        <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.breed}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Age</p>
                        <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.age} {selectedPet.ageUnit}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Gender</p>
                        <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.gender}</p>
                      </div>
                      {selectedPet.color && (
                        <div>
                          <p className="text-xs font-medium text-[#666666] font-['Roboto']">Color/Markings</p>
                          <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.color}</p>
                        </div>
                      )}
                      {selectedPet.weight && (
                        <div>
                          <p className="text-xs font-medium text-[#666666] font-['Roboto']">Weight</p>
                          <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.weight} {selectedPet.weightUnit}</p>
                        </div>
                      )}
                      {selectedPet.dateOfBirth && (
                        <div>
                          <p className="text-xs font-medium text-[#666666] font-['Roboto']">Date of Birth</p>
                          <p className="text-sm text-[#1C1C1C] font-['Roboto']">{formatDate(selectedPet.dateOfBirth)}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Spayed/Neutered</p>
                        <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.isSpayedNeutered ? 'Yes' : 'No'}</p>
                      </div>
                      {selectedPet.microchipNumber && (
                        <div className="col-span-2">
                          <p className="text-xs font-medium text-[#666666] font-['Roboto']">Microchip Number</p>
                          <p className="text-sm text-[#1C1C1C] font-mono">{selectedPet.microchipNumber}</p>
                        </div>
                      )}
                    </div>

                    {/* Medical Conditions */}
                    {selectedPet.medicalConditions && selectedPet.medicalConditions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-[#666666] mb-2 font-['Roboto']">Medical Conditions</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedPet.medicalConditions.map((condition, idx) => (
                            <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium font-['Roboto']">
                              {condition}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Allergies */}
                    {selectedPet.allergies && selectedPet.allergies.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-[#666666] mb-2 font-['Roboto']">Allergies</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedPet.allergies.map((allergy, idx) => (
                            <span key={idx} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium font-['Roboto']">
                              {allergy}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Current Medications */}
                    {selectedPet.currentMedications && selectedPet.currentMedications.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-[#666666] mb-2 font-['Roboto']">Current Medications (at registration)</p>
                        <div className="space-y-2">
                          {selectedPet.currentMedications.map((med, idx) => (
                            <div key={idx} className="bg-white p-2 rounded-lg border border-gray-200">
                              <p className="text-sm font-medium text-[#1C1C1C] font-['Poppins']">{med.name}</p>
                              <p className="text-xs text-[#666666] font-['Roboto']">
                                {med.dosage} - {med.frequency}
                                {med.startDate && ` | Started: ${formatDate(med.startDate)}`}
                              </p>
                              {med.notes && <p className="text-xs text-gray-500 mt-1">{med.notes}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Vaccination Information */}
                    {(selectedPet.lastVaccinationDate || selectedPet.nextVaccinationDue) && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-[#666666] mb-2 font-['Roboto']">Vaccination Information</p>
                        <div className="grid grid-cols-2 gap-3">
                          {selectedPet.lastVaccinationDate && (
                            <div>
                              <p className="text-xs text-[#666666] font-['Roboto']">Last Vaccination</p>
                              <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{formatDate(selectedPet.lastVaccinationDate)}</p>
                            </div>
                          )}
                          {selectedPet.nextVaccinationDue && (
                            <div>
                              <p className="text-xs text-[#666666] font-['Roboto']">Next Due</p>
                              <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{formatDate(selectedPet.nextVaccinationDue)}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Special Information */}
                    {(selectedPet.specialNeeds || selectedPet.dietaryRequirements || selectedPet.behaviorNotes) && (
                      <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                        {selectedPet.specialNeeds && (
                          <div>
                            <p className="text-xs font-medium text-[#666666] font-['Roboto']">Special Needs</p>
                            <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.specialNeeds}</p>
                          </div>
                        )}
                        {selectedPet.dietaryRequirements && (
                          <div>
                            <p className="text-xs font-medium text-[#666666] font-['Roboto']">Dietary Requirements</p>
                            <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.dietaryRequirements}</p>
                          </div>
                        )}
                        {selectedPet.behaviorNotes && (
                          <div>
                            <p className="text-xs font-medium text-[#666666] font-['Roboto']">Behavior Notes</p>
                            <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.behaviorNotes}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Emergency Contact */}
                    {selectedPet.emergencyContact && selectedPet.emergencyContact.name && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-[#666666] mb-2 font-['Roboto']">Emergency Contact</p>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <p className="text-xs text-[#666666] font-['Roboto']">Name</p>
                            <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.emergencyContact.name}</p>
                          </div>
                          {selectedPet.emergencyContact.phone && (
                            <div>
                              <p className="text-xs text-[#666666] font-['Roboto']">Phone</p>
                              <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.emergencyContact.phone}</p>
                            </div>
                          )}
                          {selectedPet.emergencyContact.relationship && (
                            <div>
                              <p className="text-xs text-[#666666] font-['Roboto']">Relationship</p>
                              <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{selectedPet.emergencyContact.relationship}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Additional Notes */}
                    {selectedPet.notes && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs font-medium text-[#666666] font-['Roboto']">Additional Notes</p>
                        <p className="text-sm text-[#1C1C1C] font-['Roboto']">{selectedPet.notes}</p>
                      </div>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-[#1C1C1C] mt-6 mb-4 flex items-center font-['Poppins']">
                    <FileText className="h-5 w-5 mr-2 text-[#6D9886]" />
                    {viewingRecord.isInitialRecord ? 'Initial Medical Record' : 'Medical Record'}
                  </h3>
                </div>
              )}

              <div className="space-y-4">
                {/* Basic Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#666666] font-['Roboto']">Record Type</p>
                    <p className="text-base text-[#1C1C1C] font-['Poppins'] font-semibold">{viewingRecord.recordType}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#666666] font-['Roboto']">Date</p>
                    <p className="text-base text-[#1C1C1C] font-['Roboto']">{formatDate(viewingRecord.recordDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#666666] font-['Roboto']">Priority</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                      viewingRecord.priority === 'Emergency' ? 'bg-red-100 text-red-800' :
                      viewingRecord.priority === 'Urgent' ? 'bg-orange-100 text-orange-800' :
                      viewingRecord.priority === 'Important' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {viewingRecord.priority}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#666666] font-['Roboto']">Status</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                      viewingRecord.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      viewingRecord.status === 'Ongoing' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {viewingRecord.status}
                    </span>
                  </div>
                </div>

                {/* Reason */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-25 p-4 rounded-xl">
                  <p className="text-sm font-medium text-[#666666] mb-1 font-['Roboto']">Reason for Visit</p>
                  <p className="text-[#1C1C1C] font-['Roboto']">{viewingRecord.reason}</p>
                </div>

                {/* Symptoms */}
                {viewingRecord.symptoms && viewingRecord.symptoms.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Symptoms</p>
                    <div className="flex flex-wrap gap-2">
                      {viewingRecord.symptoms.map((symptom, idx) => (
                        <span key={idx} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-['Roboto']">
                          {symptom}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Diagnosis */}
                {viewingRecord.diagnosis && (
                  <div className="bg-gradient-to-r from-purple-50 to-purple-25 p-4 rounded-xl">
                    <p className="text-sm font-medium text-[#666666] mb-1 font-['Roboto']">Diagnosis</p>
                    <p className="text-[#1C1C1C] font-['Roboto']">{viewingRecord.diagnosis}</p>
                  </div>
                )}

                {/* Treatment */}
                {viewingRecord.treatment && (
                  <div className="bg-gradient-to-r from-green-50 to-green-25 p-4 rounded-xl">
                    <p className="text-sm font-medium text-[#666666] mb-1 font-['Roboto']">Treatment</p>
                    <p className="text-[#1C1C1C] font-['Roboto']">{viewingRecord.treatment}</p>
                  </div>
                )}

                {/* Prescribed Medications */}
                {viewingRecord.prescribedMedications && viewingRecord.prescribedMedications.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Prescribed Medications</p>
                    <div className="space-y-2">
                      {viewingRecord.prescribedMedications.map((med, idx) => (
                        <div key={idx} className="bg-gradient-to-r from-green-50 to-green-25 p-3 rounded-xl">
                          <p className="font-medium text-[#1C1C1C] font-['Poppins']">{med.name}</p>
                          <p className="text-sm text-[#666666] font-['Roboto']">
                            Dosage: {med.dosage} | Frequency: {med.frequency}
                            {med.duration && ` | Duration: ${med.duration}`}
                          </p>
                          {med.instructions && (
                            <p className="text-sm text-[#666666] mt-1 font-['Roboto']">Instructions: {med.instructions}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Vital Signs */}
                {viewingRecord.vitalSigns && (viewingRecord.vitalSigns.temperature || viewingRecord.vitalSigns.weight || viewingRecord.vitalSigns.heartRate || viewingRecord.vitalSigns.respiratoryRate) && (
                  <div>
                    <p className="text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Vital Signs</p>
                    <div className="bg-gradient-to-r from-blue-50 to-blue-25 p-4 rounded-xl grid grid-cols-2 gap-4">
                      {viewingRecord.vitalSigns.temperature && (
                        <div>
                          <p className="text-xs text-[#666666] font-['Roboto']">Temperature</p>
                          <p className="font-medium text-[#1C1C1C] font-['Poppins']">{viewingRecord.vitalSigns.temperature}</p>
                        </div>
                      )}
                      {viewingRecord.vitalSigns.weight && (
                        <div>
                          <p className="text-xs text-[#666666] font-['Roboto']">Weight</p>
                          <p className="font-medium text-[#1C1C1C] font-['Poppins']">{viewingRecord.vitalSigns.weight}</p>
                        </div>
                      )}
                      {viewingRecord.vitalSigns.heartRate && (
                        <div>
                          <p className="text-xs text-[#666666] font-['Roboto']">Heart Rate</p>
                          <p className="font-medium text-[#1C1C1C] font-['Poppins']">{viewingRecord.vitalSigns.heartRate}</p>
                        </div>
                      )}
                      {viewingRecord.vitalSigns.respiratoryRate && (
                        <div>
                          <p className="text-xs text-[#666666] font-['Roboto']">Respiratory Rate</p>
                          <p className="font-medium text-[#1C1C1C] font-['Poppins']">{viewingRecord.vitalSigns.respiratoryRate}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Veterinarian */}
                {viewingRecord.veterinarian && (
                  <div>
                    <p className="text-sm font-medium text-[#666666] mb-1 font-['Roboto']">Veterinarian</p>
                    <p className="text-[#1C1C1C] font-['Roboto']">
                      {viewingRecord.veterinarian.name} - {viewingRecord.veterinarian.clinic}
                    </p>
                  </div>
                )}

                {/* General Notes */}
                {viewingRecord.generalNotes && (
                  <div className="bg-gradient-to-r from-gray-50 to-gray-25 p-4 rounded-xl">
                    <p className="text-sm font-medium text-[#666666] mb-1 font-['Roboto']">General Notes</p>
                    <p className="text-[#1C1C1C] font-['Roboto']">{viewingRecord.generalNotes}</p>
                  </div>
                )}

                {/* Private Notes (Admin Only) */}
                {viewingRecord.privateNotes && (
                  <div className="bg-gradient-to-r from-yellow-50 to-yellow-25 p-4 rounded-xl border border-yellow-200">
                    <p className="text-sm font-medium text-yellow-900 mb-1 font-['Poppins']">🔒 Private Notes (Admin Only)</p>
                    <p className="text-yellow-900 font-['Roboto']">{viewingRecord.privateNotes}</p>
                  </div>
                )}

                {/* Record Tracking */}
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-[#666666] font-['Roboto']">
                    Added by: <span className="font-medium">{viewingRecord.addedBy.userName}</span> ({viewingRecord.addedBy.userRole}) on {formatDate(viewingRecord.addedBy.addedAt)}
                  </p>
                  {viewingRecord.lastUpdatedBy && (
                    <p className="text-xs text-[#666666] mt-1 font-['Roboto']">
                      Last updated by: <span className="font-medium">{viewingRecord.lastUpdatedBy.userName}</span> on {formatDate(viewingRecord.lastUpdatedBy.updatedAt)}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setShowViewRecordModal(false)}
                className="px-4 py-2 bg-gray-100 text-[#666666] rounded-lg hover:bg-gray-200 transition-colors font-['Roboto'] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Medical Record Modal */}
      {showAddRecordModal && selectedPet && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#6D9886] to-[#5a8070]">
              <h2 className="text-xl font-semibold text-white font-['Poppins']">Add Medical Record</h2>
              <button
                onClick={() => setShowAddRecordModal(false)}
                className="text-white hover:text-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                      Record Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={newRecord.recordType}
                      onChange={(e) => setNewRecord({...newRecord, recordType: e.target.value})}
                      className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    >
                      <option value="Checkup">Checkup</option>
                      <option value="Vaccination">Vaccination</option>
                      <option value="Treatment">Treatment</option>
                      <option value="Surgery">Surgery</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Lab Test">Lab Test</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Priority</label>
                    <select
                      value={newRecord.priority}
                      onChange={(e) => setNewRecord({...newRecord, priority: e.target.value})}
                      className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    >
                      <option value="Routine">Routine</option>
                      <option value="Important">Important</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newRecord.reason}
                    onChange={(e) => setNewRecord({...newRecord, reason: e.target.value})}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="e.g., Annual checkup, Vaccination, Illness"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Symptoms</label>
                  <div className="flex space-x-2 mb-2">
                    <input
                      type="text"
                      value={currentSymptom}
                      onChange={(e) => setCurrentSymptom(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
                      className="flex-1 px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      placeholder="Add symptom"
                    />
                    <button
                      type="button"
                      onClick={addSymptom}
                      className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070]"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {newRecord.symptoms.map((symptom, idx) => (
                      <span key={idx} className="inline-flex items-center bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-['Roboto']">
                        {symptom}
                        <button onClick={() => removeSymptom(idx)} className="ml-2">
                          <X className="h-4 w-4" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Diagnosis</label>
                  <textarea
                    value={newRecord.diagnosis}
                    onChange={(e) => setNewRecord({...newRecord, diagnosis: e.target.value})}
                    rows="2"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="Diagnosis details"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Treatment</label>
                  <textarea
                    value={newRecord.treatment}
                    onChange={(e) => setNewRecord({...newRecord, treatment: e.target.value})}
                    rows="2"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="Treatment plan"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Prescribed Medications</label>
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    <input
                      type="text"
                      value={currentMedication.name}
                      onChange={(e) => setCurrentMedication({...currentMedication, name: e.target.value})}
                      className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      value={currentMedication.dosage}
                      onChange={(e) => setCurrentMedication({...currentMedication, dosage: e.target.value})}
                      className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      placeholder="Dosage"
                    />
                    <input
                      type="text"
                      value={currentMedication.frequency}
                      onChange={(e) => setCurrentMedication({...currentMedication, frequency: e.target.value})}
                      className="px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                      placeholder="Frequency"
                    />
                    <button
                      type="button"
                      onClick={addMedication}
                      className="px-4 py-2 bg-[#6D9886] text-white rounded-lg hover:bg-[#5a8070]"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {newRecord.prescribedMedications.map((med, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-green-50 p-2 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-[#1C1C1C] font-['Roboto']">{med.name}</p>
                          <p className="text-xs text-[#666666] font-['Roboto']">{med.dosage} - {med.frequency}</p>
                        </div>
                        <button onClick={() => removeMedication(idx)}>
                          <X className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">General Notes</label>
                  <textarea
                    value={newRecord.generalNotes}
                    onChange={(e) => setNewRecord({...newRecord, generalNotes: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                    placeholder="Additional notes"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Private Notes (Admin Only)</label>
                  <textarea
                    value={newRecord.privateNotes}
                    onChange={(e) => setNewRecord({...newRecord, privateNotes: e.target.value})}
                    rows="2"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] bg-yellow-50 font-['Roboto']"
                    placeholder="Internal notes (not visible to users)"
                  />
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3">
              <button
                onClick={() => setShowAddRecordModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-['Roboto'] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMedicalRecord}
                disabled={addingRecord}
                className="px-4 py-2 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white rounded-lg hover:shadow-lg transition-all flex items-center disabled:opacity-50 font-['Roboto'] font-medium"
              >
                {addingRecord ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5 mr-2" />
                    Add Record
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Record Modal */}
      {showEditRecordModal && editingRecord && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-500">
              <h2 className="text-xl font-semibold text-white font-['Poppins']">Edit Medical Record</h2>
              <button
                onClick={() => setShowEditRecordModal(false)}
                className="text-white hover:text-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Record Type</label>
                    <select
                      value={editingRecord.recordType}
                      onChange={(e) => setEditingRecord({...editingRecord, recordType: e.target.value})}
                      className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                    >
                      <option value="Initial Record">Initial Record</option>
                      <option value="Checkup">Checkup</option>
                      <option value="Vaccination">Vaccination</option>
                      <option value="Treatment">Treatment</option>
                      <option value="Surgery">Surgery</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Lab Test">Lab Test</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Priority</label>
                    <select
                      value={editingRecord.priority}
                      onChange={(e) => setEditingRecord({...editingRecord, priority: e.target.value})}
                      className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                    >
                      <option value="Routine">Routine</option>
                      <option value="Important">Important</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Reason</label>
                  <input
                    type="text"
                    value={editingRecord.reason}
                    onChange={(e) => setEditingRecord({...editingRecord, reason: e.target.value})}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Diagnosis</label>
                  <textarea
                    value={editingRecord.diagnosis || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, diagnosis: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Treatment</label>
                  <textarea
                    value={editingRecord.treatment || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, treatment: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">General Notes</label>
                  <textarea
                    value={editingRecord.generalNotes || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, generalNotes: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Private Notes (Admin Only)</label>
                  <textarea
                    value={editingRecord.privateNotes || ''}
                    onChange={(e) => setEditingRecord({...editingRecord, privateNotes: e.target.value})}
                    rows="2"
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 bg-yellow-50 font-['Roboto']"
                    placeholder="Internal notes not visible to users"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Status</label>
                  <select
                    value={editingRecord.status}
                    onChange={(e) => setEditingRecord({...editingRecord, status: e.target.value})}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-blue-500 font-['Roboto']"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3">
              <button
                onClick={() => setShowEditRecordModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-['Roboto'] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRecord}
                disabled={updatingRecord}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-lg transition-all flex items-center disabled:opacity-50 font-['Roboto'] font-medium"
              >
                {updatingRecord ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5 mr-2" />
                    Update Record
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Pet Modal */}
      {showEditModal && editingPet && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#6D9886] to-[#5a8070]">
              <h2 className="text-xl font-semibold text-white font-['Poppins']">Edit Pet Details</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-white hover:text-gray-200"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Pet Name</label>
                  <input
                    type="text"
                    value={editingPet.petName}
                    onChange={(e) => setEditingPet({ ...editingPet, petName: e.target.value })}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Breed</label>
                  <input
                    type="text"
                    value={editingPet.breed}
                    onChange={(e) => setEditingPet({ ...editingPet, breed: e.target.value })}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Age</label>
                  <input
                    type="number"
                    value={editingPet.age}
                    onChange={(e) => setEditingPet({ ...editingPet, age: e.target.value })}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Weight</label>
                  <input
                    type="number"
                    value={editingPet.weight || ''}
                    onChange={(e) => setEditingPet({ ...editingPet, weight: e.target.value })}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#666666] mb-2 font-['Roboto']">Status</label>
                  <select
                    value={editingPet.status}
                    onChange={(e) => setEditingPet({ ...editingPet, status: e.target.value })}
                    className="w-full px-4 py-2 border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#6D9886] font-['Roboto']"
                  >
                    <option value="Active">Active</option>
                    <option value="Deceased">Deceased</option>
                    <option value="Transferred">Transferred</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-['Roboto'] font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdatePet}
                  className="px-4 py-2 bg-gradient-to-r from-[#6D9886] to-[#5a8070] text-white rounded-lg hover:shadow-lg transition-all flex items-center font-['Roboto'] font-medium"
                >
                  <Save className="h-5 w-5 mr-2" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-[#1C1C1C] mb-2 font-['Poppins']">
              Confirm Delete
            </h3>
            <p className="text-[#666666] mb-6 font-['Roboto']">
              Are you sure you want to delete this pet and all associated medical records? 
              This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-['Roboto'] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeletePet(showDeleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-['Roboto'] font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
