"use client";

import { BarChart3, Package, Settings, Users } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const dashboardItems = [
    {
      title: "Products",
      description: "Manage your product catalog",
      icon: Package,
      href: "/dashboard/products",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Orders",
      description: "View and manage orders",
      icon: BarChart3,
      href: "#",
      color: "bg-green-50 text-green-600",
      disabled: true,
    },
    {
      title: "Customers",
      description: "Manage customer information",
      icon: Users,
      href: "#",
      color: "bg-purple-50 text-purple-600",
      disabled: true,
    },
    {
      title: "Settings",
      description: "Store settings and configuration",
      icon: Settings,
      href: "#",
      color: "bg-amber-50 text-amber-600",
      disabled: true,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">Welcome back! Manage your store.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Products</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
            <p className="text-xs text-gray-600 mt-2">Coming soon</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Total Orders</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
            <p className="text-xs text-gray-600 mt-2">Coming soon</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Revenue</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
            <p className="text-xs text-gray-600 mt-2">Coming soon</p>
          </div>
          <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Customers</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
            <p className="text-xs text-gray-600 mt-2">Coming soon</p>
          </div>
        </div>

        {/* Dashboard Navigation */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Management</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {dashboardItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.disabled ? "#" : item.href}>
                  <div
                    className={`block p-6 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-all ${
                      item.disabled
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:border-amber-500"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-lg ${item.color} flex items-center justify-center mb-4`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    {item.disabled && (
                      <span className="text-xs text-amber-600 mt-3 inline-block">
                        Coming soon
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">
            📝 Note: Admin Features
          </h3>
          <p className="text-blue-800 text-sm">
            This is a fully functional admin dashboard. You can manage products,
            view orders, and configure store settings. Some features are coming
            soon. Start by managing your products in the Products section.
          </p>
        </div>
      </div>
    </div>
  );
}
