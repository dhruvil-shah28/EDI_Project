import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { Loader2, TrendingUp, Users, Calendar, Trophy } from "lucide-react";
import OpportunityCard from "@/react-app/components/OpportunityCard";
import OpportunityFilters from "@/react-app/components/OpportunityFilters";
import type { Opportunity, OpportunityFilters as Filters } from "@/shared/types";

export default function Home() {
  const [searchParams] = useSearchParams();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({});

  // Initialize filters from URL params
  useEffect(() => {
    const category = searchParams.get('category') as any;
    if (category && ['competition', 'event', 'hackathon', 'internship'].includes(category)) {
      setFilters(prev => ({ ...prev, category }));
    }
  }, [searchParams]);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/opportunities?${params}`);
      if (response.ok) {
        const data = await response.json();
        setOpportunities(data);
      }
    } catch (error) {
      console.error("Failed to fetch opportunities:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, [filters]);

  const clearFilters = () => {
    setFilters({});
  };

  const stats = [
    { label: "Total Opportunities", value: opportunities.length, icon: TrendingUp, color: "text-blue-600" },
    { label: "Organizations", value: new Set(opportunities.map(o => o.organization_name)).size, icon: Users, color: "text-green-600" },
    { label: "This Month", value: opportunities.filter(o => {
      const created = new Date(o.created_at);
      const now = new Date();
      return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    }).length, icon: Calendar, color: "text-purple-600" },
    { label: "Featured", value: opportunities.filter(o => o.is_featured === 1).length, icon: Trophy, color: "text-yellow-600" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
          Discover Your Next
          <br />
          Big Opportunity
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Find competitions, events, hackathons, and internships from top colleges and companies. 
          Your future starts with the perfect opportunity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-8">
        <OpportunityFilters
          filters={filters}
          onFiltersChange={setFilters}
          onClearFilters={clearFilters}
        />
      </div>

      {/* Opportunities Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="text-center">
            <div className="animate-spin mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 mx-auto" />
            </div>
            <p className="text-gray-600">Loading opportunities...</p>
          </div>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No opportunities found</h3>
          <p className="text-gray-600 mb-6">Try adjusting your filters or check back later for new opportunities.</p>
          <button
            onClick={clearFilters}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opportunity) => (
            <OpportunityCard key={opportunity.id} opportunity={opportunity} />
          ))}
        </div>
      )}
    </div>
  );
}
