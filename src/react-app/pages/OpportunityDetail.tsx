import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { ArrowLeft, MapPin, Calendar, ExternalLink, DollarSign, Users, Building2, Wifi, Trophy, Code, Briefcase } from "lucide-react";
import type { Opportunity } from "@/shared/types";

const categoryIcons = {
  competition: Trophy,
  event: Calendar,
  hackathon: Code,
  internship: Briefcase,
};

const categoryColors = {
  competition: "text-yellow-600 bg-yellow-100",
  event: "text-green-600 bg-green-100",
  hackathon: "text-purple-600 bg-purple-100",
  internship: "text-blue-600 bg-blue-100",
};

const orgTypeIcons = {
  college: Users,
  company: Building2,
  nonprofit: Users,
  government: Building2,
};

export default function OpportunityDetail() {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOpportunity = async () => {
      try {
        const response = await fetch(`/api/opportunities/${id}`);
        if (response.ok) {
          const data = await response.json();
          setOpportunity(data);
        }
      } catch (error) {
        console.error("Failed to fetch opportunity:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOpportunity();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-8"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Opportunity not found</h1>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Back to opportunities
          </Link>
        </div>
      </div>
    );
  }

  const CategoryIcon = categoryIcons[opportunity.category];
  const OrgIcon = orgTypeIcons[opportunity.organization_type];
  const categoryColorClass = categoryColors[opportunity.category];
  
  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link */}
      <Link 
        to="/" 
        className="inline-flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to opportunities</span>
      </Link>

      <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 overflow-hidden">
        {/* Header */}
        <div className="p-8 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl ${categoryColorClass}`}>
                <CategoryIcon className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{opportunity.title}</h1>
                <div className="flex items-center space-x-3 text-lg text-gray-600">
                  <OrgIcon className="w-5 h-5" />
                  <span>{opportunity.organization_name}</span>
                  <span className="text-gray-400">•</span>
                  <span className="capitalize">{opportunity.organization_type}</span>
                </div>
              </div>
            </div>
            
            {opportunity.is_featured === 1 && (
              <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-medium px-3 py-1 rounded-full">
                Featured
              </div>
            )}
          </div>

          {/* Quick Info */}
          <div className="flex flex-wrap gap-4 text-sm">
            {opportunity.location && (
              <div className="flex items-center space-x-2 bg-white/50 px-3 py-1 rounded-full">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>{opportunity.location}</span>
              </div>
            )}
            
            {opportunity.is_remote === 1 && (
              <div className="flex items-center space-x-2 bg-green-100 text-green-700 px-3 py-1 rounded-full">
                <Wifi className="w-4 h-4" />
                <span>Remote</span>
              </div>
            )}
            
            {opportunity.deadline && (
              <div className="flex items-center space-x-2 bg-red-100 text-red-700 px-3 py-1 rounded-full">
                <Calendar className="w-4 h-4" />
                <span>Due {formatDate(opportunity.deadline)}</span>
              </div>
            )}
            
            {opportunity.prize_amount && (
              <div className="flex items-center space-x-2 bg-green-100 text-green-700 px-3 py-1 rounded-full">
                <DollarSign className="w-4 h-4" />
                <span>{opportunity.prize_amount}</span>
              </div>
            )}
            
            <div className={`flex items-center px-3 py-1 rounded-full font-medium capitalize ${categoryColorClass}`}>
              {opportunity.category}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {opportunity.description}
                  </p>
                </div>
              </div>

              {opportunity.requirements && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">Requirements</h2>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {opportunity.requirements}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Apply Button */}
              {opportunity.application_url && (
                <a
                  href={opportunity.application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 font-medium"
                >
                  <span>Apply Now</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {/* Details Card */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h3 className="font-semibold text-gray-900">Details</h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-medium capitalize">{opportunity.category}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Organization:</span>
                    <span className="font-medium">{opportunity.organization_name}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium capitalize">{opportunity.organization_type}</span>
                  </div>
                  
                  {opportunity.location && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">{opportunity.location}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Remote:</span>
                    <span className="font-medium">{opportunity.is_remote === 1 ? "Yes" : "No"}</span>
                  </div>
                  
                  {opportunity.deadline && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Deadline:</span>
                      <span className="font-medium">{formatDate(opportunity.deadline)}</span>
                    </div>
                  )}
                  
                  {opportunity.prize_amount && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Prize:</span>
                      <span className="font-medium">{opportunity.prize_amount}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">Posted:</span>
                    <span className="font-medium">
                      {new Date(opportunity.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
