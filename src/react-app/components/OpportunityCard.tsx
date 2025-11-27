import { Link } from "react-router";
import { MapPin, Calendar, Trophy, Code, Briefcase, Users, DollarSign, Wifi, Building2 } from "lucide-react";
import type { Opportunity } from "@/shared/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
}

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

export default function OpportunityCard({ opportunity }: OpportunityCardProps) {
  const CategoryIcon = categoryIcons[opportunity.category];
  const OrgIcon = orgTypeIcons[opportunity.organization_type];
  const categoryColorClass = categoryColors[opportunity.category];
  
  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Link to={`/opportunities/${opportunity.id}`}>
      <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-6 hover:shadow-xl hover:bg-white/90 transition-all duration-300 group cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${categoryColorClass}`}>
              <CategoryIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                {opportunity.title}
              </h3>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                <OrgIcon className="w-4 h-4" />
                <span>{opportunity.organization_name}</span>
                <span className="text-gray-400">•</span>
                <span className="capitalize">{opportunity.organization_type}</span>
              </div>
            </div>
          </div>
          
          {opportunity.is_featured === 1 && (
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-medium px-2 py-1 rounded-full">
              Featured
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm line-clamp-2 mb-4">
          {opportunity.description}
        </p>

        {/* Details */}
        <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
          {opportunity.location && (
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>{opportunity.location}</span>
            </div>
          )}
          
          {opportunity.is_remote === 1 && (
            <div className="flex items-center space-x-1 text-green-600">
              <Wifi className="w-3 h-3" />
              <span>Remote</span>
            </div>
          )}
          
          {opportunity.deadline && (
            <div className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>Due {formatDate(opportunity.deadline)}</span>
            </div>
          )}
          
          {opportunity.prize_amount && (
            <div className="flex items-center space-x-1 text-green-600">
              <DollarSign className="w-3 h-3" />
              <span>{opportunity.prize_amount}</span>
            </div>
          )}
        </div>

        {/* Category Tag */}
        <div className="flex justify-between items-center">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${categoryColorClass}`}>
            {opportunity.category}
          </span>
          
          <span className="text-xs text-gray-400">
            {new Date(opportunity.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>
    </Link>
  );
}
