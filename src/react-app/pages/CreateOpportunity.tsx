import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import type { CreateOpportunity } from "@/shared/types";

export default function CreateOpportunityPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateOpportunity>({
    title: "",
    description: "",
    category: "competition",
    organization_name: "",
    organization_type: "college",
    location: "",
    deadline: "",
    application_url: "",
    requirements: "",
    prize_amount: "",
    is_remote: false,
    is_featured: false,
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to post opportunities</h1>
          <button
            onClick={() => navigate("/")}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Back to home
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/opportunities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        navigate("/");
      } else {
        const error = await response.json();
        alert("Failed to create opportunity: " + (error.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Failed to create opportunity:", error);
      alert("Failed to create opportunity. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to opportunities</span>
        </button>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Post New Opportunity</h1>
        <p className="text-gray-600">Share an amazing opportunity with the student community.</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-8 space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            id="title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Google Summer of Code 2024"
          />
        </div>

        {/* Category and Organization Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="category"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="competition">Competition</option>
              <option value="event">Event</option>
              <option value="hackathon">Hackathon</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          <div>
            <label htmlFor="organization_type" className="block text-sm font-medium text-gray-700 mb-2">
              Organization Type *
            </label>
            <select
              id="organization_type"
              required
              value={formData.organization_type}
              onChange={(e) => setFormData({ ...formData, organization_type: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="college">College</option>
              <option value="company">Company</option>
              <option value="nonprofit">Nonprofit</option>
              <option value="government">Government</option>
            </select>
          </div>
        </div>

        {/* Organization Name */}
        <div>
          <label htmlFor="organization_name" className="block text-sm font-medium text-gray-700 mb-2">
            Organization Name *
          </label>
          <input
            type="text"
            id="organization_name"
            required
            value={formData.organization_name}
            onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Google, MIT, Microsoft"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Provide a detailed description of the opportunity..."
          />
        </div>

        {/* Location and Remote */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., San Francisco, CA"
            />
          </div>

          <div className="flex items-center space-x-4 pt-8">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.is_remote}
                onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Remote Available</span>
            </label>
          </div>
        </div>

        {/* Deadline and Prize Amount */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 mb-2">
              Deadline
            </label>
            <input
              type="date"
              id="deadline"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="prize_amount" className="block text-sm font-medium text-gray-700 mb-2">
              Prize/Compensation
            </label>
            <input
              type="text"
              id="prize_amount"
              value={formData.prize_amount}
              onChange={(e) => setFormData({ ...formData, prize_amount: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., $5,000, Paid internship"
            />
          </div>
        </div>

        {/* Application URL */}
        <div>
          <label htmlFor="application_url" className="block text-sm font-medium text-gray-700 mb-2">
            Application URL
          </label>
          <input
            type="url"
            id="application_url"
            value={formData.application_url}
            onChange={(e) => setFormData({ ...formData, application_url: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/apply"
          />
        </div>

        {/* Requirements */}
        <div>
          <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-2">
            Requirements
          </label>
          <textarea
            id="requirements"
            rows={3}
            value={formData.requirements}
            onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="List any specific requirements or qualifications..."
          />
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Post Opportunity</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
