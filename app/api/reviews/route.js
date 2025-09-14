import { NextResponse } from 'next/server';
import connectToMongoose from '@/lib/mongoose';
import Review from '@/lib/models/Reviews'; // You'll need to create this model

export async function GET() {
  try {
    await connectToMongoose();
    const reviews = await Review.find().sort({ createdAt: -1 });
    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' }, 
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectToMongoose();
    const body = await request.json();
    
    const review = new Review(body);
    await review.save();

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' }, 
      { status: 500 }
    );
  }
}