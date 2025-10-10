import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { connectToDatabase } from "@/lib/mongodb";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy-key');

export async function POST(request) {
  // Parse request body once
  const requestBody = await request.json();
  const { petData, userPreferences, limit = 3 } = requestBody;
  
  try {

    if (!petData) {
      return NextResponse.json(
        { error: "Pet data is required" },
        { status: 400 }
      );
    }

    // Get all available pets from database
    const { db } = await connectToDatabase();
    const allPets = await db.collection("pets")
      .find({ 
        status: "Available",
        _id: { $ne: petData._id } // Exclude the current pet
      })
      .toArray();

    if (allPets.length === 0) {
      return NextResponse.json({
        success: true,
        data: []
      });
    }

    // Get the generative model (free tier)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Build the prompt for Gemini to find similar pets
    const petsInfo = allPets.map(pet => 
      `Pet: ${pet.name} (${pet.breed}, ${pet.age} years, ${pet.gender}, ${pet.size}, Energy: ${pet.energyLevel}, Temperament: ${pet.temperament}, Good with Kids: ${pet.goodWithKids}, Good with Pets: ${pet.goodWithPets})`
    ).join('\n');

    const prompt = `You are an AI Pet Matchmaker. Based on the reference pet and user preferences, suggest ${limit} similar pets that would be good alternatives.

Reference Pet:
- Name: ${petData.name}
- Breed: ${petData.breed}
- Age: ${petData.age} years
- Gender: ${petData.gender}
- Size: ${petData.size}
- Energy Level: ${petData.energyLevel}
- Temperament: ${petData.temperament}
- Good with Kids: ${petData.goodWithKids ? 'Yes' : 'No'}
- Good with Other Pets: ${petData.goodWithPets ? 'Yes' : 'No'}
- Special Needs: ${petData.specialNeeds ? 'Yes' : 'No'}

User Preferences:
- Home Type: ${userPreferences?.homeType || 'Not specified'}
- Family Size: ${userPreferences?.familySize || 'Not specified'}
- Activity Level: ${userPreferences?.activityLevel || 'Not specified'}
- Allergies: ${userPreferences?.allergies || 'Not specified'}
- Preferred Pet Size: ${userPreferences?.preferredPetSize || 'Not specified'}

Available Pets:
${petsInfo}

Please analyze and return a JSON response with the names of the ${limit} most similar pets that would be good alternatives, considering:
1. Similar breed characteristics
2. Compatible energy levels
3. Similar temperament
4. Size compatibility
5. User preferences

Return only a JSON array of pet names in this exact format:
["Pet Name 1", "Pet Name 2", "Pet Name 3"]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    let recommendedPetNames;
    try {
      // Clean the response text to extract JSON array
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        recommendedPetNames = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON array found in response");
      }
    } catch (parseError) {
      console.error("Error parsing Gemini response:", parseError);
      console.error("Raw response:", text);
      
      // Fallback: return pets with similar characteristics
      recommendedPetNames = allPets
        .filter(pet => 
          pet.breed === petData.breed || 
          pet.size === petData.size || 
          pet.energyLevel === petData.energyLevel
        )
        .slice(0, limit)
        .map(pet => pet.name);
    }

    // Find the actual pet objects for the recommended names
    const recommendedPets = allPets.filter(pet => 
      recommendedPetNames.includes(pet.name)
    ).slice(0, limit);

    // If we don't have enough recommendations, fill with similar pets
    if (recommendedPets.length < limit) {
      const remainingPets = allPets.filter(pet => 
        !recommendedPets.some(rec => rec._id.toString() === pet._id.toString())
      );
      
      // Add pets with similar characteristics
      const similarPets = remainingPets.filter(pet => 
        pet.size === petData.size || 
        pet.energyLevel === petData.energyLevel ||
        pet.goodWithKids === petData.goodWithKids
      ).slice(0, limit - recommendedPets.length);
      
      recommendedPets.push(...similarPets);
    }

    return NextResponse.json({
      success: true,
      data: recommendedPets
    });

  } catch (error) {
    console.error("Error in pet recommendations API:", error);
    
    // Fallback: return pets with similar characteristics
    try {
      const { db } = await connectToDatabase();
      
      const similarPets = await db.collection("pets")
        .find({ 
          status: "Available",
          _id: { $ne: petData._id },
          $or: [
            { breed: petData.breed },
            { size: petData.size },
            { energyLevel: petData.energyLevel }
          ]
        })
        .limit(parseInt(limit))
        .toArray();

      return NextResponse.json({
        success: true,
        data: similarPets
      });
    } catch (fallbackError) {
      console.error("Fallback error:", fallbackError);
      return NextResponse.json({
        success: true,
        data: []
      });
    }
  }
}
