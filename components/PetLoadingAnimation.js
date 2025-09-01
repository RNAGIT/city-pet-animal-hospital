import { Heart } from "lucide-react"

export default function PetLoadingAnimation({ 
  showSkeleton = true, 
  centerOnly = false,
  message = "Finding Your Perfect Companion...",
  subMessage = "Loading adorable pets waiting for their forever homes"
}) {
  if (centerOnly) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        {/* Animated Pet Icons */}
        <div className="relative mb-8">
          {/* Spinning circle */}
          <div className="w-24 h-24 border-4 border-[#6D9886] border-t-transparent rounded-full animate-spin"></div>
          
          {/* Animated heart in center */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Heart className="h-8 w-8 text-[#6D9886] animate-pulse fill-current" />
          </div>
        </div>
        
        {/* Loading Text */}
        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] animate-pulse">
            {message}
          </h3>
          <p className="text-[#666666] font-['Roboto'] animate-pulse">
            {subMessage}
          </p>
        </div>
        
        {/* Animated paw prints */}
        <div className="flex space-x-2 mt-6">
          {[0, 0.1, 0.2, 0.3].map((delay, index) => (
            <div
              key={index}
              className="w-3 h-3 bg-[#6D9886] rounded-full animate-bounce"
              style={{ animationDelay: `${delay}s` }}
            ></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb Skeleton */}
      <div className="bg-[#F6F6F6] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2">
            <div className="h-4 bg-gray-200 rounded w-12 animate-pulse"></div>
            <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar Skeleton */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              {/* Filter Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="h-6 bg-gray-200 rounded w-16 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
              </div>
              
              {/* Search Skeleton */}
              <div className="mb-6">
                <div className="h-4 bg-gray-200 rounded w-12 mb-2 animate-pulse"></div>
                <div className="h-10 bg-gray-100 rounded-lg animate-pulse"></div>
              </div>
              
              {/* Filter Categories */}
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="mb-6">
                  <div className="h-4 bg-gray-200 rounded w-20 mb-3 animate-pulse"></div>
                  <div className="space-y-2">
                    {[1, 2, 3].map((j) => (
                      <div key={j} className="flex items-center space-x-2">
                        <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            {/* Header Skeleton */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
              <div>
                <div className="h-8 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
              </div>
              <div className="mt-4 sm:mt-0">
                <div className="h-10 bg-gray-100 rounded-lg w-40 animate-pulse"></div>
              </div>
            </div>

            {/* Loading Animation Center */}
            <div className="flex flex-col items-center justify-center py-16">
              {/* Animated Pet Icons */}
              <div className="relative mb-8">
                {/* Spinning circle */}
                <div className="w-24 h-24 border-4 border-[#6D9886] border-t-transparent rounded-full animate-spin"></div>
                
                {/* Animated heart in center */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <Heart className="h-8 w-8 text-[#6D9886] animate-pulse fill-current" />
                </div>
              </div>
              
              {/* Loading Text */}
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-[#1C1C1C] font-['Poppins'] animate-pulse">
                  {message}
                </h3>
                <p className="text-[#666666] font-['Roboto'] animate-pulse">
                  {subMessage}
                </p>
              </div>
              
              {/* Animated paw prints */}
              <div className="flex space-x-2 mt-6">
                {[0, 0.1, 0.2, 0.3].map((delay, index) => (
                  <div
                    key={index}
                    className="w-3 h-3 bg-[#6D9886] rounded-full animate-bounce"
                    style={{ animationDelay: `${delay}s` }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Pet Cards Skeleton Grid */}
            {showSkeleton && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-lg animate-pulse opacity-50"
                    style={{ 
                      animationDelay: `${index * 0.1}s`,
                      animationDuration: '2s' 
                    }}
                  >
                    {/* Image Skeleton */}
                    <div className="w-full h-64 bg-gray-200 rounded-t-2xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                    </div>
                    
                    <div className="p-6">
                      {/* Name */}
                      <div className="h-6 bg-gray-200 rounded w-24 mb-2 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                      </div>
                      
                      {/* Breed & Age */}
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                      </div>
                      
                      {/* Gender & Size */}
                      <div className="h-4 bg-gray-200 rounded w-20 mb-4 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                      </div>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <div className="h-6 bg-gray-200 rounded-full w-20 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                        </div>
                        <div className="h-6 bg-gray-200 rounded-full w-24 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                        </div>
                      </div>
                      
                      {/* Price & Label */}
                      <div className="flex justify-between items-center mb-4">
                        <div className="h-6 bg-gray-200 rounded w-24 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-16 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                        </div>
                      </div>
                      
                      {/* Button */}
                      <div className="h-12 bg-gray-200 rounded-xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

