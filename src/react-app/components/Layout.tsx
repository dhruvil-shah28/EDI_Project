import { ReactNode } from "react";
import { Link } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { Plus, LogIn, LogOut, User, Search, Trophy, Calendar, Code, Briefcase } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, redirectToLogin, logout, isPending } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Search className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                OrbitUp
              </span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors flex items-center space-x-1">
                <Search className="w-4 h-4" />
                <span>Browse</span>
              </Link>
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <Link to="/?category=competition" className="flex items-center space-x-1 hover:text-yellow-500 transition-colors">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  <span>Competitions</span>
                </Link>
                <Link to="/?category=event" className="flex items-center space-x-1 hover:text-green-500 transition-colors">
                  <Calendar className="w-4 h-4 text-green-500" />
                  <span>Events</span>
                </Link>
                <Link to="/?category=hackathon" className="flex items-center space-x-1 hover:text-purple-500 transition-colors">
                  <Code className="w-4 h-4 text-purple-500" />
                  <span>Hackathons</span>
                </Link>
                <Link to="/?category=internship" className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                  <Briefcase className="w-4 h-4 text-blue-500" />
                  <span>Internships</span>
                </Link>
              </div>
            </nav>

            {/* Auth Section */}
            <div className="flex items-center space-x-4">
              {!isPending && (
                <>
                  {user ? (
                    <>
                      <Link
                        to="/create"
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Post</span>
                      </Link>
                      <div className="flex items-center space-x-3">
                        <Link to="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                          </div>
                          <span className="hidden sm:block text-sm">{user.google_user_data.given_name || user.email}</span>
                        </Link>
                        <button
                          onClick={logout}
                          className="text-gray-500 hover:text-red-600 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={redirectToLogin}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-gray-200/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 OrbitUp. Connecting students with amazing opportunities.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
