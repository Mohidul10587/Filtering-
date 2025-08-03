import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">MongoDB Product Filter System</h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Experience our sophisticated product filtering system powered by MongoDB with hierarchical categories,
            dynamic counts, price ranges, and real-time updates. Perfect for e-commerce applications.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Features</h3>
              <ul className="text-left text-gray-600 space-y-2">
                <li>• MongoDB database integration</li>
                <li>• Hierarchical category filtering</li>
                <li>• Dynamic product counts</li>
                <li>• Price range slider</li>
                <li>• Multi-select and single-select filters</li>
                <li>• URL-based state management</li>
                <li>• Real-time updates with SWR</li>
              </ul>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Database Features</h3>
              <ul className="text-left text-gray-600 space-y-2">
                <li>• Mongoose ODM with TypeScript</li>
                <li>• Normalized data structure</li>
                <li>• Optimized indexes for performance</li>
                <li>• Data validation and constraints</li>
                <li>• Seed script for sample data</li>
                <li>• Production-ready architecture</li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Setup Instructions</h3>
            <div className="text-left text-gray-600 space-y-2">
              <p>
                <strong>1.</strong> Install MongoDB locally or use MongoDB Atlas
              </p>
              <p>
                <strong>2.</strong> Update MONGODB_URI in .env.local file
              </p>
              <p>
                <strong>3.</strong> Run: <code className="bg-gray-100 px-2 py-1 rounded">npm install</code>
              </p>
              <p>
                <strong>4.</strong> Seed database: <code className="bg-gray-100 px-2 py-1 rounded">npm run seed</code>
              </p>
              <p>
                <strong>5.</strong> Start development:{" "}
                <code className="bg-gray-100 px-2 py-1 rounded">npm run dev</code>
              </p>
            </div>
          </div>

          <Link href="/products">
            <Button size="lg" className="text-lg px-8 py-4">
              Explore Product Filters
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
