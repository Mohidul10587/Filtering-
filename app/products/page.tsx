"use client";

import { Button } from "@/components/ui/button";

import { ArrowLeft, Database } from "lucide-react";
import Link from "next/link";
import CompanyBanner from "@/components/company-banner";
import ProductFilterSystem from "@/components/product-filter-system";

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Database className="w-8 h-8 text-blue-600" />
              MongoDB Product Filter
            </h1>
          </div>
        </div>
      </div>

      {/* Company Banner Section */}
      <CompanyBanner />

      {/* Product Filter System Section */}
      <ProductFilterSystem />
    </div>
  );
}
