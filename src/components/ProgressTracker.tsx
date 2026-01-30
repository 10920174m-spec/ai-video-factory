'use client';
import { useState, useEffect } from 'react';
import { RenderingJob } from '@/types';

interface Props {
    jobId: string;
    onReset: () => void;
}

const STAGE_LABELS: Record<string, string> = {
    'pending': 'في الانتظار',
    'script_generation': 'توليد السكريبت',
    'visual_generation': 'توليد المشاهد',
    'audio_generation': 'توليد الصوت',
    'rendering': 'إنتاج الفيديو',
    'completed': 'اكتمل',
    'failed': 'فشل'
};

export default function ProgressTracker({ jobId, onReset }: Props) {
    const [job, setJob] = useState<RenderingJob | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!jobId) return;

        const fetchStatus = async () => {
            try {
                const res = await fetch(`/api/render/${jobId}`);
                if (res.ok) {
                    const data = await res.json();
                    setJob(data);
                }
            } catch (error) {
                console.error('Error fetching job status:', error);
            } finally {
                setLoading(false);
            }
        };

        // Initial fetch
        fetchStatus();

        // Poll every 2 seconds if not completed or failed
        const interval = setInterval(() => {
            if (job?.status !== 'completed' && job?.status !== 'failed') {
                fetchStatus();
            }
        }, 2000);

        return () => clearInterval(interval);
    }, [jobId, job?.status]);

    if (loading && !job) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-white text-xl">جاري التحميل...</div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-white text-xl">الوظيفة غير موجودة</div>
            </div>
        );
    }

    const isCompleted = job.status === 'completed';
    const isFailed = job.status === 'failed';

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
            <div className="max-w-3xl mx-auto mt-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-white mb-2">
                        {isCompleted ? '✅ اكتمل الإنتاج!' : isFailed ? '❌ فشل الإنتاج' : '⚙️ جاري الإنتاج...'}
                    </h1>
                    <p className="text-purple-200">معرف الوظيفة: {jobId}</p>
                </div>

                {/* Progress Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 mb-6">
                    {/* Status */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-white font-semibold text-lg">الحالة الحالية</span>
                            <span className="text-purple-300 text-lg">{STAGE_LABELS[job.status] || job.status}</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden">
                            <div
                                className={`h-4 rounded-full transition-all duration-500 ${isFailed ? 'bg-red-500' : isCompleted ? 'bg-green-500' : 'bg-gradient-to-r from-purple-500 to-pink-500'
                                    }`}
                                style={{ width: `${job.progress}%` }}
                            ></div>
                        </div>
                        <div className="text-right mt-2 text-purple-200 text-sm">{job.progress}%</div>
                    </div>

                    {/* Stages */}
                    <div className="space-y-4">
                        {['script_generation', 'visual_generation', 'audio_generation', 'rendering'].map((stage, idx) => {
                            const stages = ['pending', 'script_generation', 'visual_generation', 'audio_generation', 'rendering', 'completed'];
                            const currentIndex = stages.indexOf(job.status);
                            const stageIndex = stages.indexOf(stage);
                            const isActive = currentIndex === stageIndex;
                            const isDone = currentIndex > stageIndex;

                            return (
                                <div key={stage} className={`flex items-center gap-4 p-4 rounded-xl transition-all ${isActive ? 'bg-purple-500/30 border border-purple-400' : isDone ? 'bg-green-500/20' : 'bg-white/5'
                                    }`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${isDone ? 'bg-green-500 text-white' : isActive ? 'bg-purple-500 text-white animate-pulse' : 'bg-white/20 text-purple-300'
                                        }`}>
                                        {isDone ? '✓' : idx + 1}
                                    </div>
                                    <div className="flex-1">
                                        <div className={`font-semibold ${isActive || isDone ? 'text-white' : 'text-purple-300'}`}>
                                            {STAGE_LABELS[stage]}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Error Message */}
                    {isFailed && job.error_message && (
                        <div className="mt-6 bg-red-500/20 border border-red-500 rounded-xl p-4">
                            <div className="text-red-200">
                                <strong>خطأ:</strong> {job.error_message}
                            </div>
                        </div>
                    )}

                    {/* Download Button */}
                    {isCompleted && job.output_url && (
                        <div className="mt-8">
                            <a
                                href={job.output_url}
                                download
                                className="block w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-5 px-8 rounded-2xl text-center text-lg transition-all transform hover:scale-[1.02] shadow-lg"
                            >
                                📥 تحميل الفيديو
                            </a>
                        </div>
                    )}

                    {/* Reset Button */}
                    <button
                        onClick={onReset}
                        className="w-full mt-4 bg-white/10 hover:bg-white/20 text-white font-semibold py-4 px-6 rounded-xl transition-all"
                    >
                        إنشاء فيديو جديد
                    </button>
                </div>

                {/* Info */}
                {!isCompleted && !isFailed && (
                    <div className="text-center text-purple-200 text-sm">
                        يمكن أن تستغرق العملية من 2-5 دقائق حسب طول الفيديو
                    </div>
                )}
            </div>
        </div>
    );
}
