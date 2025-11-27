import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { ArrowLeft, User, Mail, Calendar, Edit3, Save, X, Settings, Bell, Shield, LogOut } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState("");

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your profile</h1>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Back to home
          </Link>
        </div>
      </div>
    );
  }

  const handleEditName = () => {
    setEditedName(user.google_user_data.given_name || "");
    setIsEditing(true);
  };

  const handleSaveName = () => {
    // In a real app, you would save this to the backend
    setIsEditing(false);
    // For now, we just close the edit mode since we can't actually update Google data
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedName("");
  };

  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link */}
      <Link 
        to="/" 
        className="inline-flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to home</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-2">
          <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 overflow-hidden">
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-8">
              <div className="flex items-center space-x-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    {isEditing ? (
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={editedName}
                          onChange={(e) => setEditedName(e.target.value)}
                          className="text-2xl font-bold bg-white border border-gray-300 rounded px-2 py-1"
                          placeholder="Enter your name"
                        />
                        <button
                          onClick={handleSaveName}
                          className="text-green-600 hover:text-green-700"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3">
                        <h1 className="text-2xl font-bold text-gray-900">
                          {user.google_user_data.given_name || "User"}
                        </h1>
                        <button
                          onClick={handleEditName}
                          className="text-gray-500 hover:text-blue-600 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600 mb-2">
                    <Mail className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Member since {joinDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="p-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Full Name</h3>
                  <p className="text-gray-600">
                    {user.google_user_data.name || "Not provided"}
                  </p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Email Address</h3>
                  <p className="text-gray-600">{user.email}</p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Account Type</h3>
                  <p className="text-gray-600">Google Account</p>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">User ID</h3>
                  <p className="text-gray-600 text-sm font-mono">{user.id}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to="/create"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
              >
                <Edit3 className="w-4 h-4" />
                <span>Post Opportunity</span>
              </Link>
              
              <Link
                to="/"
                className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all duration-200 flex items-center space-x-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Browse Opportunities</span>
              </Link>
            </div>
          </div>

          {/* Account Settings */}
          <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Account Settings</h3>
            <div className="space-y-3">
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-3">
                <Settings className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">General Settings</span>
              </button>
              
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-3">
                <Bell className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">Notifications</span>
              </button>
              
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-3">
                <Shield className="w-4 h-4 text-gray-500" />
                <span className="text-gray-700">Privacy & Security</span>
              </button>
              
              <hr className="my-2" />
              
              <button
                onClick={logout}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-50 transition-colors flex items-center space-x-3 text-red-600"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Account Stats */}
          <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Your Activity</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Opportunities Viewed</span>
                <span className="font-medium text-gray-900">--</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Applications Submitted</span>
                <span className="font-medium text-gray-900">--</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Opportunities Posted</span>
                <span className="font-medium text-gray-900">--</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              Activity tracking coming soon
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
