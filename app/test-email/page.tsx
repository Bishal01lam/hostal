import { DebugEmail } from "@/components/debug-email";
import { DebugAddListing } from "@/components/debug-add-listing";

export default function TestEmailPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Debug Tools</h1>
        <p className="text-gray-600 mb-8">
          Use these tools to test and debug your application functionality.
        </p>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold mb-4">
              Email Configuration Test
            </h2>
            <DebugEmail />
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Add Listing Test</h2>
            <DebugAddListing />
          </div>
        </div>

        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h2 className="font-semibold mb-2">Troubleshooting Steps:</h2>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Test email configuration first</li>
            <li>Test add listing functionality</li>
            <li>Check the results for any errors</li>
            <li>If successful, check your email inbox (and spam folder)</li>
            <li>If there are errors, check your Supabase project settings</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
