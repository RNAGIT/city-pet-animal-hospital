"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  PawPrint, 
  Plus, 
  Calendar, 
  Activity, 
  AlertCircle, 
  FileText,
  ChevronDown,
  ChevronUp,
  Syringe,
  Heart,
  Filter
} from 'lucide-react';

export default function MyPetsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPet, setSelectedPet] = useState(null);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [recordFilter, setRecordFilter] = useState('all');

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch user's pets
  useEffect(() => {
    if (status === 'authenticated') {
      fetchPets();
    }
  }, [status]);

  // Fetch medical records when a pet is selected
  useEffect(() => {
    if (selectedPet) {
      fetchMedicalRecords(selectedPet._id);
    }
  }, [selectedPet, recordFilter]);

  const fetchPets = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/owner-pets?status=all');
      const data = await response.json();

      if (data.success) {
        setPets(data.pets);
        // Auto-select first pet if available
        if (data.pets.length > 0 && !selectedPet) {
          setSelectedPet(data.pets[0]);
        }
      } else {
        setError(data.error || 'Failed to fetch pets');
      }
    } catch (error) {
      console.error('Error fetching pets:', error);
      setError('Failed to load your pets');
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicalRecords = async (petId) => {
    try {
      setLoadingRecords(true);
      const url = new URL('/api/owner-pet-medical-records', window.location.origin);
      url.searchParams.append('ownerPetId', petId);
      if (recordFilter !== 'all') {
        url.searchParams.append('recordType', recordFilter);
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setMedicalRecords(data.records);
      } else {
        setError(data.error || 'Failed to fetch medical records');
      }
    } catch (error) {
      console.error('Error fetching medical records:', error);
      setError('Failed to load medical records');
    } finally {
      setLoadingRecords(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Emergency': return 'text-red-700 bg-red-100 border-red-200';
      case 'Urgent': return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'Important': return 'text-amber-700 bg-amber-100 border-amber-200';
      default: return 'text-blue-700 bg-blue-100 border-blue-200';
    }
  };

  const getRecordTypeIcon = (recordType) => {
    switch (recordType) {
      case 'Vaccination': return <Syringe className="h-5 w-5" />;
      case 'Checkup': return <Activity className="h-5 w-5" />;
      case 'Treatment': return <Heart className="h-5 w-5" />;
      case 'Emergency': return <AlertCircle className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-500 mx-auto"></div>
          <p className="mt-4 text-amber-700 font-semibold font-['Poppins']">Loading your pets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-xl border-2 border-amber-200">
            <div className="flex items-center space-x-4">
              <div className="bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-400 p-4 rounded-2xl shadow-xl">
                <PawPrint className="h-10 w-10 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-600 bg-clip-text text-transparent font-['Poppins']">
                  My Pets
                </h1>
                <p className="text-gray-700 mt-1 font-medium">
                  Manage your pets and their medical records
                </p>
              </div>
            </div>
            <Link
              href="/my-pets/add"
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:from-amber-600 hover:via-yellow-600 hover:to-orange-600 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 font-['Poppins']"
            >
              <Plus className="h-5 w-5" />
              <span>Add New Pet</span>
            </Link>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2" />
            {error}
          </div>
        )}

        {pets.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center border-2 border-amber-200">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl mb-4 shadow-lg">
              <PawPrint className="h-12 w-12 text-amber-600" />
            </div>
            <h3 className="text-2xl font-bold text-amber-800 mb-2 font-['Poppins']">
              No Pets Yet
            </h3>
            <p className="text-gray-700 mb-6 font-medium">
              Start by registering your first pet to track their medical records and care.
            </p>
            <Link
              href="/my-pets/add"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-white px-8 py-4 rounded-xl font-bold hover:from-amber-600 hover:via-yellow-600 hover:to-orange-600 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 font-['Poppins']"
            >
              <Plus className="h-5 w-5" />
              <span>Register Your Pet</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pets List */}
            <div className="lg:col-span-1">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-4 border-2 border-amber-200">
                <h2 className="text-xl font-bold text-amber-800 mb-4 px-2 font-['Poppins']">
                  Your Pets ({pets.length})
                </h2>
                <div className="space-y-2">
                  {pets.map((pet) => (
                    <button
                      key={pet._id}
                      onClick={() => setSelectedPet(pet)}
                      className={`w-full text-left p-4 rounded-xl transition-all ${
                        selectedPet?._id === pet._id
                          ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-400 text-white shadow-xl scale-105'
                          : 'bg-amber-50/50 hover:bg-amber-100/80 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        {pet.petImage ? (
                          <img
                            src={pet.petImage}
                            alt={pet.petName}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        ) : (
                          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                            selectedPet?._id === pet._id ? 'bg-white/20' : 'bg-[#6D9886]'
                          }`}>
                            <PawPrint className={`h-8 w-8 ${
                              selectedPet?._id === pet._id ? 'text-white' : 'text-white'
                            }`} />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className={`font-semibold text-lg truncate ${
                            selectedPet?._id === pet._id ? 'text-white' : 'text-[#1C1C1C]'
                          }`}>
                            {pet.petName}
                          </h3>
                          <p className={`text-sm truncate ${
                            selectedPet?._id === pet._id ? 'text-white/90' : 'text-gray-600'
                          }`}>
                            {pet.breed} • {pet.species}
                          </p>
                          <p className={`text-xs mt-1 ${
                            selectedPet?._id === pet._id ? 'text-white/80' : 'text-gray-500'
                          }`}>
                            {pet.age} {pet.ageUnit} • {pet.gender}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Pet Details & Medical Records */}
            <div className="lg:col-span-2">
              {selectedPet && (
                <div className="space-y-6">
                  {/* Pet Information Card */}
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border-2 border-amber-200">
                    <div className="bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-400 px-6 py-5 shadow-lg">
                      <h2 className="text-2xl font-bold text-white font-['Poppins']">
                        {selectedPet.petName}
                      </h2>
                      <p className="text-white/95 font-medium">
                        {selectedPet.breed} • {selectedPet.species}
                      </p>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-500">Age</p>
                          <p className="font-semibold text-gray-900">
                            {selectedPet.age} {selectedPet.ageUnit}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Gender</p>
                          <p className="font-semibold text-gray-900">{selectedPet.gender}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Weight</p>
                          <p className="font-semibold text-gray-900">
                            {selectedPet.weight ? `${selectedPet.weight} ${selectedPet.weightUnit}` : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Color</p>
                          <p className="font-semibold text-gray-900">{selectedPet.color || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Status</p>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                            selectedPet.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {selectedPet.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Spayed/Neutered</p>
                          <p className="font-semibold text-gray-900">
                            {selectedPet.isSpayedNeutered ? 'Yes' : 'No'}
                          </p>
                        </div>
                      </div>

                      {selectedPet.medicalConditions && selectedPet.medicalConditions.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-sm text-gray-500 mb-2">Medical Conditions</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedPet.medicalConditions.map((condition, index) => (
                              <span
                                key={index}
                                className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                              >
                                {condition}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedPet.allergies && selectedPet.allergies.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-sm text-gray-500 mb-2">Allergies</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedPet.allergies.map((allergy, index) => (
                              <span
                                key={index}
                                className="inline-block px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                              >
                                {allergy}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedPet.nextVaccinationDue && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex items-center space-x-2 text-amber-600">
                            <Syringe className="h-5 w-5" />
                            <div>
                              <p className="text-sm font-medium">Next Vaccination Due</p>
                              <p className="text-sm">{formatDate(selectedPet.nextVaccinationDue)}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Medical Records Section */}
                  <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-amber-200">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-amber-800 font-['Poppins']">
                        Medical Records
                      </h3>
                      <div className="flex items-center space-x-2">
                        <Filter className="h-5 w-5 text-gray-500" />
                        <select
                          value={recordFilter}
                          onChange={(e) => setRecordFilter(e.target.value)}
                          className="px-3 py-2 border-2 border-amber-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-400 focus:border-amber-400 bg-white/50 hover:bg-white transition-all"
                        >
                          <option value="all">All Records</option>
                          <option value="Vaccination">Vaccinations</option>
                          <option value="Checkup">Checkups</option>
                          <option value="Treatment">Treatments</option>
                          <option value="Emergency">Emergencies</option>
                          <option value="Surgery">Surgeries</option>
                          <option value="Lab Test">Lab Tests</option>
                        </select>
                      </div>
                    </div>

                    {loadingRecords ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto"></div>
                        <p className="mt-2 text-amber-700 text-sm font-medium">Loading records...</p>
                      </div>
                    ) : medicalRecords.length === 0 ? (
                      <div className="text-center py-12">
                        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-600">No medical records found</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Medical records will appear here after visits to our clinic
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {medicalRecords.map((record) => (
                          <div
                            key={record._id}
                            className="border-2 border-amber-200 rounded-xl overflow-hidden hover:shadow-lg transition-all bg-white/50 hover:bg-white/80"
                          >
                            <button
                              onClick={() => setExpandedRecord(
                                expandedRecord === record._id ? null : record._id
                              )}
                              className="w-full px-4 py-3 flex items-center justify-between hover:bg-amber-50/50 transition-all"
                            >
                              <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-lg border-2 ${getPriorityColor(record.priority)}`}>
                                  {getRecordTypeIcon(record.recordType)}
                                </div>
                                <div className="text-left">
                                  <p className="font-semibold text-gray-900">{record.recordType}</p>
                                  <p className="text-sm text-gray-600">{record.reason}</p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {formatDate(record.recordDate)}
                                  </p>
                                </div>
                              </div>
                              {expandedRecord === record._id ? (
                                <ChevronUp className="h-5 w-5 text-gray-400" />
                              ) : (
                                <ChevronDown className="h-5 w-5 text-gray-400" />
                              )}
                            </button>

                            {expandedRecord === record._id && (
                              <div className="px-4 py-4 bg-gradient-to-br from-amber-50/50 to-yellow-50/50 border-t-2 border-amber-200">
                                <div className="space-y-3">
                                  {record.diagnosis && (
                                    <div>
                                      <p className="text-sm font-medium text-gray-700">Diagnosis</p>
                                      <p className="text-sm text-gray-600 mt-1">{record.diagnosis}</p>
                                    </div>
                                  )}

                                  {record.treatment && (
                                    <div>
                                      <p className="text-sm font-medium text-gray-700">Treatment</p>
                                      <p className="text-sm text-gray-600 mt-1">{record.treatment}</p>
                                    </div>
                                  )}

                                  {record.symptoms && record.symptoms.length > 0 && (
                                    <div>
                                      <p className="text-sm font-medium text-gray-700 mb-2">Symptoms</p>
                                      <div className="flex flex-wrap gap-2">
                                        {record.symptoms.map((symptom, index) => (
                                          <span
                                            key={index}
                                            className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs"
                                          >
                                            {symptom}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {record.prescribedMedications && record.prescribedMedications.length > 0 && (
                                    <div>
                                      <p className="text-sm font-medium text-gray-700 mb-2">Prescribed Medications</p>
                                      <div className="space-y-2">
                                        {record.prescribedMedications.map((med, index) => (
                                          <div key={index} className="bg-white p-2 rounded border border-gray-200">
                                            <p className="text-sm font-medium text-gray-900">{med.name}</p>
                                            <p className="text-xs text-gray-600">
                                              {med.dosage} - {med.frequency} for {med.duration}
                                            </p>
                                            {med.instructions && (
                                              <p className="text-xs text-gray-500 mt-1">{med.instructions}</p>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {record.vitalSigns && (record.vitalSigns.temperature || record.vitalSigns.weight || record.vitalSigns.heartRate || record.vitalSigns.respiratoryRate) && (
                                    <div>
                                      <p className="text-sm font-medium text-gray-700 mb-2">Vital Signs</p>
                                      <div className="bg-white p-3 rounded border border-gray-200">
                                        <div className="grid grid-cols-2 gap-3 text-xs">
                                          {record.vitalSigns.temperature && (
                                            <div>
                                              <span className="text-gray-500">Temperature:</span>
                                              <span className="ml-1 font-medium text-gray-900">{record.vitalSigns.temperature}</span>
                                            </div>
                                          )}
                                          {record.vitalSigns.weight && (
                                            <div>
                                              <span className="text-gray-500">Weight:</span>
                                              <span className="ml-1 font-medium text-gray-900">{record.vitalSigns.weight}</span>
                                            </div>
                                          )}
                                          {record.vitalSigns.heartRate && (
                                            <div>
                                              <span className="text-gray-500">Heart Rate:</span>
                                              <span className="ml-1 font-medium text-gray-900">{record.vitalSigns.heartRate}</span>
                                            </div>
                                          )}
                                          {record.vitalSigns.respiratoryRate && (
                                            <div>
                                              <span className="text-gray-500">Respiratory Rate:</span>
                                              <span className="ml-1 font-medium text-gray-900">{record.vitalSigns.respiratoryRate}</span>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {record.veterinarian && (
                                    <div className="pt-3 border-t border-gray-200">
                                      <p className="text-xs text-gray-500">Veterinarian</p>
                                      <p className="text-sm text-gray-700">
                                        {record.veterinarian.name} - {record.veterinarian.clinic}
                                      </p>
                                    </div>
                                  )}

                                  {record.generalNotes && (
                                    <div className="pt-3 border-t border-gray-200">
                                      <p className="text-xs text-gray-500 mb-1">Notes</p>
                                      <p className="text-sm text-gray-700">{record.generalNotes}</p>
                                    </div>
                                  )}

                                  {record.followUpRequired && record.followUpDate && (
                                    <div className="pt-3 border-t border-gray-200">
                                      <div className="flex items-center space-x-2 text-amber-600">
                                        <Calendar className="h-4 w-4" />
                                        <div>
                                          <p className="text-xs font-medium">Follow-up Required</p>
                                          <p className="text-xs">{formatDate(record.followUpDate)}</p>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                                    <span>Added by: {record.addedBy.userName}</span>
                                    <span className={`px-2 py-1 rounded ${
                                      record.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                      record.status === 'Ongoing' ? 'bg-blue-100 text-blue-700' :
                                      'bg-gray-100 text-gray-700'
                                    }`}>
                                      {record.status}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

