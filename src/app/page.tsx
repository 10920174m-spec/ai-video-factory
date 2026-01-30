import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-500/50">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
            AI Video Generator
          </h1>
          <p className="text-xl text-purple-200 max-w-2xl mx-auto">
            Rendering Architecture - Backend orchestration with dedicated FFmpeg worker
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Status Cards */}
              <div className="bg-gradient-to-br from-green-400/20 to-green-600/20 rounded-2xl p-6 border border-green-400/30">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <h3 className="text-white font-semibold text-lg">Next.js Backend</h3>
                </div>
                <p className="text-green-100 text-sm">API Routes Active</p>
              </div>

              <div className="bg-gradient-to-br from-blue-400/20 to-blue-600/20 rounded-2xl p-6 border border-blue-400/30">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                  <h3 className="text-white font-semibold text-lg">Rendering Worker</h3>
                </div>
                <p className="text-blue-100 text-sm">Polling for Jobs</p>
              </div>
            </div>

            {/* Features */}
            <div className="mb-8">
              <h2 className="text-white text-xl font-semibold mb-4">System Features</h2>
              <div className="grid gap-3">
                <div className="flex items-center gap-3 text-purple-100">
                  <svg className="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Asynchronous job queue management</span>
                </div>
                <div className="flex items-center gap-3 text-purple-100">
                  <svg className="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Real-time progress tracking via polling</span>
                </div>
                <div className="flex items-center gap-3 text-purple-100">
                  <svg className="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>FFmpeg-based video rendering</span>
                </div>
                <div className="flex items-center gap-3 text-purple-100">
                  <svg className="w-5 h-5 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Organized media storage structure</span>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                href="/create"
                className="group block w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 px-8 rounded-2xl text-center transition-all transform hover:scale-[1.02] shadow-lg shadow-purple-500/50"
              >
                <div className="flex items-center justify-center gap-3">
                  <span className="text-lg">إنشاء فيديو جديد</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </Link>

              <Link
                href="/test-render"
                className="group block w-full bg-white/10 hover:bg-white/20 border-2 border-purple-400 text-white font-bold py-4 px-8 rounded-2xl text-center transition-all"
              >
                <div className="flex items-center justify-center gap-3">
                  <span className="text-lg">صفحة الاختبار</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
              </Link>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-white/5 border-t border-white/10 px-8 py-4">
            <p className="text-purple-200 text-sm text-center">
              Powered by Next.js, Supabase, and FFmpeg
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <a
            href="http://localhost:3000/api/render"
            className="text-purple-300 hover:text-white text-sm transition-colors"
          >
            API Endpoint
          </a>
          <span className="text-purple-600">•</span>
          <a
            href="https://supabase.com/dashboard/project/pzqvrsionyoznzevugwa"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-300 hover:text-white text-sm transition-colors"
          >
            Supabase Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
