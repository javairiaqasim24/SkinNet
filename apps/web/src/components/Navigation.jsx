import React from "react";
import {
  Home,
  Search,
  Users,
  MessageSquare,
  LineChart as ChartIcon,
  Settings,
  User,
  ShieldCheck,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import useUser from "@/utils/useUser";
import useAuth from "@/utils/useAuth";

export default function Navigation() {
  const [isOpen, setIsOpen] = React.useState(false);
  const { data: user } = useUser();
  const { signOut } = useAuth();

  const navItems = [
    { name: "Dashboard", icon: Home, href: "/dashboard" },
    { name: "AI Screening", icon: ShieldCheck, href: "/screening" },
    { name: "Community", icon: Users, href: "/community" },
    { name: "Progress Tracker", icon: ChartIcon, href: "/progress" },
    { name: "AI Chat", icon: MessageSquare, href: "/chat" },
  ];

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl text-gray-900">SkinNet</span>
        </div>
        <button onClick={() => setIsOpen(true)} className="p-2 text-gray-600">
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:h-screen
      `}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center shadow-lg shadow-[#2563EB]/20">
                <ShieldCheck className="text-white w-6 h-6" />
              </div>
              <span className="font-bold text-2xl text-gray-900 tracking-tight">
                SkinNet
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-gray-500"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.name === "Community" ? "/community" : item.href}
                className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-[#2563EB]/5 hover:text-[#2563EB] rounded-xl transition-all group"
              >
                <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">{item.name}</span>
              </a>
            ))}
          </nav>

          {/* User Profile / Auth */}
          <div className="p-4 border-t space-y-4">
            {user ? (
              <>
                <div className="flex items-center gap-3 p-2">
                  <div className="w-10 h-10 rounded-full bg-[#06B6D4]/10 flex items-center justify-center border border-[#06B6D4]/20 overflow-hidden">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="text-[#06B6D4] w-5 h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <a
                  href="/account/signin"
                  className="block w-full text-center py-2.5 text-sm font-semibold text-[#2563EB] hover:bg-[#2563EB]/5 rounded-lg border border-[#2563EB] transition-all"
                >
                  Sign In
                </a>
                <a
                  href="/account/signup"
                  className="block w-full text-center py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg shadow-lg shadow-[#2563EB]/20 transition-all"
                >
                  Create Account
                </a>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
