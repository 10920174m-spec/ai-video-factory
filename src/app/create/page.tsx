'use client';
import { useState } from 'react';
import { VideoRequest } from '@/types';
import ProgressTracker from '@/components/ProgressTracker';

export default function CreatePage() {
    const [formData, setFormData] = useState<VideoRequest>({
        prompt: '',
        duration: 30,
        aspectRatio: '16:9',
        voice: 'male'
    });

    const [jobId, setJobId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const res = await fetch('/api/render', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ input_data: formData })
            });

            const data = await res.json();

            if (data.id) {
                setJobId(data.id);
            } else {
                alert('خطأ في إنشاء الفيديو: ' + (data.error || 'Unknown error'));
            }
        } catch (error: any) {
            alert('خطأ: ' + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (jobId) {
        return <ProgressTracker jobId={jobId} onReset={() => setJobId(null)} />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12 mt-8">
                    <h1 className="text-5xl font-bold text-white mb-4">🎬 مصنع الفيديو بالذكاء الاصطناعي</h1>
                    <p className="text-purple-200 text-lg">أنشئ فيديو احترافي بالكامل من مجرد فكرة</p>
                </div>

                {/* Form Card */}
                <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8">
                    {/* Text Prompt */}
                    <div className="mb-8">
                        <label className="block text-white font-semibold mb-3 text-lg">
                            💡 موضوع الفيديو
                        </label>
                        <textarea
                            value={formData.prompt}
                            onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                            className="w-full bg-white/10 border border-white/30 rounded-2xl px-6 py-4 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none"
                            rows={4}
                            placeholder="مثال: فيديو عن فوائد الرياضة اليومية للصحة"
                            required
                        />
                    </div>

                    {/* Duration */}
                    <div className="mb-8">
                        <label className="block text-white font-semibold mb-3 text-lg">
                            ⏱️ مدة الفيديو
                        </label>
                        <div className="grid grid-cols-3 gap-4">
                            {[15, 30, 60].map((dur) => (
                                <button
                                    key={dur}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, duration: dur as any })}
                                    className={`py-4 px-6 rounded-xl font-semibold transition-all ${formData.duration === dur
                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50 scale-105'
                                            : 'bg-white/10 text-purple-200 hover:bg-white/20'
                                        }`}
                                >
                                    {dur} ثانية
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Aspect Ratio */}
                    <div className="mb-8">
                        <label className="block text-white font-semibold mb-3 text-lg">
                            📐 نسبة الأبعاد
                        </label>
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { value: '16:9', label: 'أفقي (YouTube)', icon: '🖥️' },
                                { value: '9:16', label: 'عمودي (TikTok)', icon: '📱' },
                                { value: '1:1', label: 'مربع (Instagram)', icon: '⬜' }
                            ].map((ratio) => (
                                <button
                                    key={ratio.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, aspectRatio: ratio.value as any })}
                                    className={`py-4 px-4 rounded-xl font-semibold transition-all text-center ${formData.aspectRatio === ratio.value
                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50 scale-105'
                                            : 'bg-white/10 text-purple-200 hover:bg-white/20'
                                        }`}
                                >
                                    <div className="text-2xl mb-1">{ratio.icon}</div>
                                    <div className="text-sm">{ratio.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Voice Selection */}
                    <div className="mb-8">
                        <label className="block text-white font-semibold mb-3 text-lg">
                            🎤 الصوت
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { value: 'male', label: 'صوت رجالي', icon: '👨' },
                                { value: 'female', label: 'صوت نسائي', icon: '👩' }
                            ].map((v) => (
                                <button
                                    key={v.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, voice: v.value as any })}
                                    className={`py-4 px-6 rounded-xl font-semibold transition-all ${formData.voice === v.value
                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50 scale-105'
                                            : 'bg-white/10 text-purple-200 hover:bg-white/20'
                                        }`}
                                >
                                    <span className="text-2xl mr-2">{v.icon}</span>
                                    {v.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting || !formData.prompt.trim()}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-bold py-5 px-8 rounded-2xl text-lg transition-all transform hover:scale-[1.02] disabled:scale-100 shadow-lg shadow-purple-500/50 disabled:shadow-none"
                    >
                        {isSubmitting ? (
                            <span className="flex items-center justify-center gap-3">
                                <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                جاري الإنشاء...
                            </span>
                        ) : (
                            <>✨ ابدأ إنشاء الفيديو</>
                        )}
                    </button>
                </form>

                {/* Info Section */}
                <div className="mt-8 bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10">
                    <h3 className="text-white font-semibold mb-3">ℹ️ كيف يعمل النظام؟</h3>
                    <ul className="text-purple-200 space-y-2 text-sm">
                        <li>• <strong>توليد السكريبت:</strong> الذكاء الاصطناعي يكتب نص الفيديو تلقائياً</li>
                        <li>• <strong>إنشاء المشاهد:</strong> يتم تحميل صور احترافية من مكتبة Pexels</li>
                        <li>• <strong>التعليق الصوتي:</strong> تحويل النص إلى صوت عربي طبيعي</li>
                        <li>• <strong>الترجمة:</strong> إضافة ترجمات تلقائية للفيديو</li>
                        <li>• <strong>الإنتاج:</strong> تجميع كل العناصر في فيديو MP4 احترافي</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
