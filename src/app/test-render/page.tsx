'use client';
import { useState, useEffect } from 'react';

export default function TestRenderPage() {
    const [loading, setLoading] = useState(false);
    const [jobId, setJobId] = useState<string | null>(null);
    const [jobStatus, setJobStatus] = useState<any>(null);

    const startRender = async () => {
        setLoading(true);
        setJobId(null);
        setJobStatus(null);
        try {
            const res = await fetch('/api/render', {
                method: 'POST',
                body: JSON.stringify({ input_data: { test: true } }),
            });
            const data = await res.json();
            if (data.id) {
                setJobId(data.id);
                setJobStatus(data);
            } else {
                alert('Failed to start: ' + JSON.stringify(data));
            }
        } catch (e: any) {
            alert('Error: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!jobId) return;
        if (jobStatus?.status === 'completed' || jobStatus?.status === 'failed') return;

        const interval = setInterval(async () => {
            try {
                const res = await fetch(`/api/render/${jobId}`);
                if (res.ok) {
                    const data = await res.json();
                    setJobStatus(data);
                }
            } catch (error) {
                console.error(error);
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [jobId, jobStatus?.status]);

    return (
        <div className="p-8 font-sans max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Rendering Architecture Test</h1>

            <div className="mb-6">
                <p className="mb-2 text-gray-600">Click below to submit a dummy rendering job to the queue.</p>
                <button
                    onClick={startRender}
                    disabled={loading || (jobId !== null && jobStatus?.status !== 'completed' && jobStatus?.status !== 'failed')}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded shadow disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    {loading ? 'Submitting...' : 'Start New Render Job'}
                </button>
            </div>

            {jobStatus && (
                <div className="mt-8 border border-gray-200 shadow-sm rounded-lg p-6 bg-white">
                    <h2 className="text-xl font-semibold mb-4 border-b pb-2">Job Status: {jobStatus.status.toUpperCase()}</h2>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Job ID:</span>
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm">{jobStatus.id}</code>
                        </div>

                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-sm font-medium text-blue-700">Progress</span>
                                <span className="text-sm font-medium text-blue-700">{jobStatus.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2.5">
                                <div
                                    className={`h-2.5 rounded-full transition-all duration-500 ${jobStatus.status === 'failed' ? 'bg-red-600' :
                                            jobStatus.status === 'completed' ? 'bg-green-600' : 'bg-blue-600'
                                        }`}
                                    style={{ width: `${jobStatus.progress}%` }}
                                ></div>
                            </div>
                        </div>

                        {jobStatus.output_url && (
                            <div className="mt-4 p-4 bg-green-50 rounded border border-green-200">
                                <p className="text-green-800 font-medium mb-2">Rendering Completed!</p>
                                <a href={jobStatus.output_url} target="_blank" className="text-blue-600 hover:underline break-all">
                                    {jobStatus.output_url}
                                </a>
                            </div>
                        )}

                        {jobStatus.error_message && (
                            <div className="mt-4 p-4 bg-red-50 rounded border border-red-200 text-red-700">
                                <strong>Error:</strong> {jobStatus.error_message}
                            </div>
                        )}

                        <div className="pt-4 mt-4 border-t border-gray-100">
                            <details>
                                <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">View Raw Data</summary>
                                <pre className="mt-2 p-3 bg-gray-50 rounded text-xs overflow-auto max-h-60 text-gray-700 border">
                                    {JSON.stringify(jobStatus, null, 2)}
                                </pre>
                            </details>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
