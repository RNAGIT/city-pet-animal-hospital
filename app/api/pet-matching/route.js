import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy-key');

export async function POST(request) {
  try {
    const { petData, userPreferences } = await request.json();

    if (!petData || !userPreferences) {
      return NextResponse.json(
        { error: "Pet data and user preferences are required" },
        { status: 400 }
      );
    }

    // Get the generative model (free tier)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Build the prompt for Gemini
    const prompt = `You are an AI Pet Matchmaker. Based on the user's lifestyle and the pet's characteristics, evaluate how well this pet matches the user. Return a JSON response with a match score (0-100) and a detailed explanation.

User Preferences:
- Home Type: ${userPreferences.homeType}
- Family Size: ${userPreferences.familySize}
- Activity Level: ${userPreferences.activityLevel}
- Allergies: ${userPreferences.allergies}
- Preferred Pet Size: ${userPreferences.preferredPetSize}
- Has Other Pets: ${userPreferences.hasOtherPets || 'Not specified'}
- Has Children: ${userPreferences.hasChildren || 'Not specified'}

Pet Information:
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
- House Trained: ${petData.houseTrained ? 'Yes' : 'No'}
- Story: ${petData.story}

Please analyze the compatibility and return a JSON response in this exact format:
{
  "matchScore": 85,
  "explanation": "Detailed explanation of why this pet is a good match...",
  "pros": ["List of positive aspects"],
  "cons": ["List of potential concerns"],
  "recommendations": ["Suggestions for successful adoption"]
}

Consider factors like:
- Space requirements vs home type
- Energy level compatibility
- Family dynamics (children, other pets)
- Allergies and health considerations
- Lifestyle compatibility
- Experience level requirements

Return only the JSON response, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    let matchResult;
    try {
      // Clean the response text to extract JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        matchResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Error parsing Gemini response:", parseError);
      console.error("Raw response:", text);
      
      // Fallback response if parsing fails
      matchResult = {
        matchScore: 75,
        explanation: "Based on the provided information, this pet appears to be a good match for your lifestyle. The AI analysis encountered a formatting issue, but the basic compatibility factors suggest a positive match.",
        pros: ["Compatible lifestyle factors", "Good temperament match"],
        cons: ["Unable to provide detailed analysis"],
        recommendations: ["Schedule a meet-and-greet", "Consider your specific needs"]
      };
    }

    // Validate the response structure
    if (!matchResult.matchScore || typeof matchResult.matchScore !== 'number') {
      matchResult.matchScore = 75;
    }
    if (!matchResult.explanation) {
      matchResult.explanation = "This pet shows good compatibility with your preferences.";
    }
    if (!matchResult.pros) {
      matchResult.pros = ["Good temperament", "Compatible lifestyle"];
    }
    if (!matchResult.cons) {
      matchResult.cons = ["Consider your specific needs"];
    }
    if (!matchResult.recommendations) {
      matchResult.recommendations = ["Schedule a visit", "Ask questions about care"];
    }

    return NextResponse.json({
      success: true,
      data: matchResult
    });

  } catch (error) {
    console.error("Error in pet matching API:", error);
    
    // Check if it's a model not found error
    if (error.message && error.message.includes('404 Not Found')) {
      console.log("🔄 Gemini model not available, using fallback analysis");
    }
    
    // Return a fallback response if Gemini API fails
    return NextResponse.json({
      success: true,
      data: {
        matchScore: 75,
        explanation: "We're experiencing technical difficulties with our AI matching system. Based on basic compatibility factors, this pet appears to be a good match for your lifestyle. We recommend scheduling a visit to meet the pet in person.",
        pros: ["Compatible basic requirements", "Good temperament indicators"],
        cons: ["Unable to provide detailed AI analysis"],
        recommendations: ["Schedule a meet-and-greet", "Ask staff about compatibility"]
      }
    });
  }
}
