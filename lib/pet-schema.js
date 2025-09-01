// Pet data schema and validation
export const petStatuses = [
  'Available',
  'Pending',
  'Adopted',
  'Medical Hold',
  'Not Available'
];

export const petTypes = [
  'Dog',
  'Cat', 
  'Bird',
  'Rabbit',
  'Other'
];

export const petSizes = [
  'Small',
  'Medium', 
  'Large',
  'Extra Large'
];

export const energyLevels = [
  'Low',
  'Medium',
  'High'
];

// Validate pet data before saving to database
export function validatePetData(petData) {
  const errors = [];

  // Required fields
  if (!petData.name || petData.name.trim().length === 0) {
    errors.push('Pet name is required');
  }

  if (!petData.type || !petTypes.includes(petData.type)) {
    errors.push('Valid pet type is required');
  }

  if (!petData.breed || petData.breed.trim().length === 0) {
    errors.push('Pet breed is required');
  }

  if (!petData.age || petData.age < 0 || petData.age > 30) {
    errors.push('Valid pet age is required (0-30 years)');
  }

  if (!petData.gender || !['Male', 'Female'].includes(petData.gender)) {
    errors.push('Valid gender is required');
  }

  if (!petData.size || !petSizes.includes(petData.size)) {
    errors.push('Valid size is required');
  }

  if (!petData.status || !petStatuses.includes(petData.status)) {
    errors.push('Valid status is required');
  }

  if (petData.adoptionFee === undefined || petData.adoptionFee < 0) {
    errors.push('Valid adoption fee is required');
  }

  // Optional but validated fields
  if (petData.energyLevel && !energyLevels.includes(petData.energyLevel)) {
    errors.push('Valid energy level is required if provided');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Transform pet data for database storage
export function transformPetForDatabase(petData) {
  return {
    ...petData,
    name: petData.name.trim(),
    breed: petData.breed.trim(),
    color: petData.color?.trim() || '',
    story: petData.story?.trim() || '',
    temperament: petData.temperament?.trim() || '',
    medicalInfo: petData.medicalInfo?.trim() || '',
    // Convert string boolean values to actual booleans
    goodWithKids: petData.goodWithKids === true || petData.goodWithKids === 'true',
    goodWithPets: petData.goodWithPets === true || petData.goodWithPets === 'true',
    specialNeeds: petData.specialNeeds === true || petData.specialNeeds === 'true',
    houseTrained: petData.houseTrained === true || petData.houseTrained === 'true',
    // Ensure arrays
    images: Array.isArray(petData.images) ? petData.images : [],
    // Add timestamps
    createdAt: petData.createdAt || new Date(),
    updatedAt: new Date()
  };
}
