import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { HowItWorks } from "@/components/how-it-works";
import { Testimonials } from "@/components/testimonials";
import { SimpleDebug } from "@/components/simple-debug";
import { ErrorMessage } from "@/components/error-message";
import { FeaturedReviews } from "@/components/featured-reviews";

export default function HomePage({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  // Move reviews fetching to client-side component

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-gray-950 dark:to-gray-900">
      {/* Display error messages */}
      {searchParams.error && <ErrorMessage message={searchParams.error} />}

      {/* Display success messages */}
      {searchParams.success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded relative mb-4">
          <div className="container mx-auto">{searchParams.success}</div>
        </div>
      )}

      <Hero />

      <Features />
      <HowItWorks />

      <FeaturedReviews />
    </div>
  );
}
