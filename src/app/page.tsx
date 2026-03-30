'use client';

import { useState } from 'react';

const VIDEO_TYPES = [
  { value: 'tutorial', label: 'Tutorial / Educational' },
  { value: 'vlog', label: 'Vlog / Lifestyle' },
  { value: 'review', label: 'Review / Opinion' },
  { value: 'podcast', label: 'Podcast / Interview' },
  { value: 'gaming', label: 'Gaming' },
  { value: 'news', label: 'News / Commentary' },
  { value: 'entertainment', label: 'Entertainment' },
];

const DESCRIPTION_STYLES = [
  { value: 'short', label: 'Short (~150 words)' },
  { value: 'medium', label: 'Medium (~300 words)' },
  { value: 'detailed', label: 'Detailed (~500 words)' },
];

export default function YouTubeDescriptionPage() {
  const [title, setTitle] = useState('');
  const [channelName, setChannelName] = useState('');
  const [videoType, setVideoType] = useState('tutorial');
  const [descriptionStyle, setDescriptionStyle] = useState('medium');
  const [includeTimestamps, setIncludeTimestamps] = useState(true);
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [keyPoints, setKeyPoints] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!title.trim()) { setError('Please enter a video title.'); return; }
    setLoading(true);
    setError('');
    setOutput('');
    try {
      const res = await fetch('/api/youtube-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, channelName, videoType, descriptionStyle, includeTimestamps, includeHashtags, keyPoints }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setOutput(data.output);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-teal-400 mb-2">YouTube Description & Chapters Generator</h1>
          <p className="text-gray-400">Generate optimized YouTube video descriptions, chapters, and hashtags.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-700/50 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-teal-300">Video Details</h2>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Video Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., How to Build an AI App in 2026"
                className="w-full bg-gray-800/70 border border-gray-600/50 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-teal-500/70 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Channel Name</label>
              <input
                type="text"
                value={channelName}
                onChange={e => setChannelName(e.target.value)}
                placeholder="e.g., Tech Insights, The Creative Lab"
                className="w-full bg-gray-800/70 border border-gray-600/50 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-teal-500/70 transition"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Video Type *</label>
              <div className="grid grid-cols-2 gap-2">
                {VIDEO_TYPES.map(v => (
                  <button
                    key={v.value}
                    onClick={() => setVideoType(v.value)}
                    className={`text-sm px-3 py-2 rounded-lg border transition text-left ${
                      videoType === v.value
                        ? 'border-teal-500 bg-teal-500/15 text-teal-300'
                        : 'border-gray-600/50 bg-gray-800/40 text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Description Style *</label>
              <div className="flex gap-2">
                {DESCRIPTION_STYLES.map(s => (
                  <button
                    key={s.value}
                    onClick={() => setDescriptionStyle(s.value)}
                    className={`flex-1 py-2 rounded-lg border text-sm transition ${
                      descriptionStyle === s.value
                        ? 'border-teal-500 bg-teal-500/15 text-teal-300'
                        : 'border-gray-600/50 bg-gray-800/40 text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTimestamps}
                  onChange={e => setIncludeTimestamps(e.target.checked)}
                  className="w-4 h-4 accent-teal-500"
                />
                Include Chapters
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHashtags}
                  onChange={e => setIncludeHashtags(e.target.checked)}
                  className="w-4 h-4 accent-teal-500"
                />
                Include Hashtags
              </label>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Key Points to Cover</label>
              <textarea
                value={keyPoints}
                onChange={e => setKeyPoints(e.target.value)}
                placeholder="List the main topics or sections covered in the video..."
                rows={3}
                className="w-full bg-gray-800/70 border border-gray-600/50 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-teal-500/70 transition resize-none"
              />
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-3 bg-teal-600 hover:bg-teal-500 disabled:bg-teal-800 disabled:text-teal-300 rounded-xl font-semibold transition"
            >
              {loading ? 'Generating...' : 'Generate Description & Chapters'}
            </button>
          </div>

          <div className="bg-gray-900/60 border border-gray-700/50 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-teal-300 mb-4">Generated Output</h2>
            {output ? (
              <div className="prose prose-invert prose-teal max-w-none text-gray-300">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">{output}</div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
                {loading ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
                    <span>Generating description...</span>
                  </div>
                ) : 'Your description will appear here.'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
