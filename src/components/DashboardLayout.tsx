import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import { apiFetch } from "@/lib/api";
import { LogOut, UserCircle, FolderKanban, Menu, X, Eye, Sparkles, Target, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showRecruiterEye, setShowRecruiterEye] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const { toast } = useToast();

  const navLinks = [
    { name: "Home", path: "/forensic-app" },
    { name: "Add Education+Experience", path: "/forensic-app/resume" },
  ];

  const loadCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await apiFetch("/api/courses/get-courses", {
        headers: { "Accept": "*/*" }
      });
      if (res.ok) {
        const data = await res.json();
        let coursesList: any[] = [];

        // Handle different response formats
        if (Array.isArray(data)) {
          coursesList = data;
        } else if (data?.data && Array.isArray(data.data)) {
          coursesList = data.data;
        } else if (data?.courses && Array.isArray(data.courses)) {
          coursesList = data.courses;
        } else if (data?.Courses && Array.isArray(data.Courses)) {
          coursesList = data.Courses;
        } else {
          // Try to extract as object keys
          const values = Object.values(data);
          if (values.length > 0 && Array.isArray(values[0])) {
            coursesList = values[0];
          }
        }

        setCourses(coursesList || []);
      } else {
        toast({
          title: "Error loading courses",
          description: "Could not fetch courses from the server.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast({
        title: "Error loading courses",
        description: String(error),
        variant: "destructive",
      });
    } finally {
      setLoadingCourses(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-poppins text-slate-900 overflow-x-hidden">
      {/* Minimal Header */}
      <header className="border-b-2 border-slate-100 sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-logo-gold/20 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 h-12 sm:h-16 flex items-center justify-between relative">
          <Link to="/marketing" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Ff76c6c8b714542afbf5bc12dc5d88cb4%2F6e1e4f352eb7470183aed315ed8a7ccb?format=webp&width=800&height=1200"
              alt="SkillGo"
              className="h-8 sm:h-10 object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-12 lg:gap-20">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-base font-semibold transition-colors ${
                  location.pathname === link.path
                    ? "text-logo-gold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4 sm:gap-12">
            <button
              onClick={() => {
                setShowRecruiterEye(true);
                loadCourses();
              }}
              className="flex items-center gap-1.5 text-xs sm:text-base font-semibold transition-colors text-slate-600 hover:text-logo-gold group whitespace-nowrap"
              title="The Recruiter's Eye 2026"
            >
              <Eye className="w-4 h-4 text-slate-600 group-hover:text-logo-gold transition-colors flex-shrink-0" />
              <span>The Recruiter's Eye 2026</span>
            </button>

            <div className="hidden sm:block -mt-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="w-10 h-10 rounded-full bg-logo-gold flex items-center justify-center font-bold text-sm text-white hover:bg-logo-gold/90 transition-colors shadow-sm ring-2 ring-white">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 mt-2">
                  <DropdownMenuItem
                    onClick={() => { logout(); navigate("/"); }}
                    className="text-red-600 cursor-pointer py-2"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b-2 border-slate-100 animate-in slide-in-from-top duration-200">
            <nav className="flex flex-col p-4 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-semibold transition-colors ${
                    location.pathname === link.path
                      ? "text-logo-gold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <button
                onClick={() => {
                  setShowRecruiterEye(true);
                  loadCourses();
                  setIsMobileMenuOpen(false);
                }}
                className="text-base font-semibold transition-colors text-slate-600 hover:text-logo-gold text-left flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                The Recruiter's Eye 2026
              </button>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-logo-gold flex items-center justify-center font-bold text-xs text-white">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{user?.name}</span>
                </div>
                <button
                  onClick={() => { logout(); navigate("/"); }}
                  className="text-sm font-semibold text-red-600 hover:text-red-700"
                >
                  Sign out
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {children}
      </main>

      {/* Recruiter's Eye 2026 Modal */}
      <Dialog open={showRecruiterEye} onOpenChange={(open) => {
        if (!open) {
          setShowRecruiterEye(false);
        }
      }}>
        <DialogContent className="border-0 shadow-2xl rounded-lg bg-white overflow-hidden max-w-4xl">
          <DialogClose className="absolute right-4 top-4" />

          <DialogHeader className="relative pt-4 pb-3 px-6 text-center bg-gradient-to-r from-logo-blue/5 to-logo-gold/5 rounded-b-2xl">
            <div className="flex items-baseline justify-center gap-2">
              <DialogTitle className="text-lg sm:text-xl font-black text-logo-blue">
                The Recruiter's Eye
              </DialogTitle>
              <p className="text-lg sm:text-xl font-black text-logo-gold">2026</p>
            </div>
          </DialogHeader>

          <div className="px-6 py-4 space-y-3 max-h-[80vh] overflow-y-auto pr-2">
            {/* Main Description */}
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium m-0">
              Discover the skills, tools, and demand trends shaping your field — then design a project that proves your capability.
            </p>

            {/* CTA Section */}
            <div className="p-4 bg-gradient-to-r from-logo-blue/5 to-logo-gold/5 border-l-4 border-logo-gold rounded-lg">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                <span className="text-logo-blue font-black">Ready to stand out?</span> Use these insights to design a project that demonstrates your expertise and aligns with what the market demands.
              </p>
            </div>

            {/* Available Fields Section */}
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mb-3 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-logo-gold" />
                Available Fields
              </h3>

              {loadingCourses ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-3 border-logo-gold border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : courses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {courses.map((course, index) => {
                    const courseName = course.name || course.Name || course.courseName || "Untitled Course";
                    const courseId = course.id || course.courseId || index;
                    return (
                      <div
                        key={courseId}
                        className="group p-4 bg-white border-2 border-slate-100 rounded-lg hover:border-logo-gold/60 hover:shadow-md hover:bg-gradient-to-br hover:from-white hover:to-logo-gold/5 transition-all duration-300 cursor-pointer"
                        onClick={() => {
                          setShowRecruiterEye(false);
                          toast({
                            title: "Field Selected",
                            description: `You've selected ${courseName}. Explore this field and create amazing projects!`,
                          });
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-gradient-to-br from-logo-blue/10 to-logo-gold/10 rounded group-hover:from-logo-blue/20 group-hover:to-logo-gold/20 transition-all flex-shrink-0">
                            <Target className="w-4 h-4 text-logo-gold" />
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm group-hover:text-logo-blue transition-colors">
                            {courseName}
                          </h4>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-500 font-semibold">No fields available at this time.</p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Toaster />
    </div>
  );
};

export default DashboardLayout;
