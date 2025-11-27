import { Search, Filter, X } from "lucide-react";
import type { OpportunityFilters } from "@/shared/types";

interface OpportunityFiltersProps {
  filters: OpportunityFilters;
  onFiltersChange: (filters: OpportunityFilters) => void;
  onClearFilters: () => void;
}

export default function OpportunityFilters({ 
  filters, 
  onFiltersChange, 
  onClearFilters 
}: OpportunityFiltersProps) {
  const hasActiveFilters = Object.values(filters).some(value => value !== undefined && value !== "");

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-6">
      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search opportunities..."
          value={filters.search || ""}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80"
        />
      </div>

      {/* Filter Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-xs text-red-600 hover:text-red-700 flex items-center space-x-1"
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Filter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Category</label>
          <select
            value={filters.category || ""}
            onChange={(e) => onFiltersChange({ 
              ...filters, 
              category: e.target.value as any || undefined 
            })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 text-sm"
          >
            <option value="">All Categories</option>
            <option value="competition">Competitions</option>
            <option value="event">Events</option>
            <option value="hackathon">Hackathons</option>
            <option value="internship">Internships</option>
          </select>
        </div>

        {/* Organization Type */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Organization</label>
          <select
            value={filters.organization_type || ""}
            onChange={(e) => onFiltersChange({ 
              ...filters, 
              organization_type: e.target.value as any || undefined 
            })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 text-sm"
          >
            <option value="">All Organizations</option>
            <option value="college">Colleges</option>
            <option value="company">Companies</option>
            <option value="nonprofit">Nonprofits</option>
            <option value="government">Government</option>
          </select>
        </div>

        {/* Location */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Location</label>
          <input
            type="text"
            placeholder="City, State"
            value={filters.location || ""}
            onChange={(e) => onFiltersChange({ ...filters, location: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 text-sm"
          />
        </div>

        {/* Remote */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Remote Options</label>
          <select
            value={filters.is_remote === undefined ? "" : filters.is_remote.toString()}
            onChange={(e) => onFiltersChange({ 
              ...filters, 
              is_remote: e.target.value === "" ? undefined : e.target.value === "true"
            })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 text-sm"
          >
            <option value="">All Locations</option>
            <option value="true">Remote Only</option>
            <option value="false">In-Person Only</option>
          </select>
        </div>
      </div>
    </div>
  );
}
