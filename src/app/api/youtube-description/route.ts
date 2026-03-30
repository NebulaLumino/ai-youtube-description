import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
  baseURL: 'https://api.deepseek.com/v1',
});

export async function POST(req: NextRequest) {
  try {
    const { title, channelName, videoType, descriptionStyle, includeTimestamps, includeHashtags, keyPoints } = await req.json();

    const lengthInstruction =
      descriptionStyle === 'short'
        ? 'Generate a concise YouTube description (~150-200 words).'
        : descriptionStyle === 'detailed'
        ? 'Generate a comprehensive YouTube description (400-600 words).'
        : 'Generate a medium-length YouTube description (200-400 words).';

    const typeInstruction =
      videoType === 'tutorial'
        ? 'This is a tutorial/educational video. Structure the description to highlight what viewers will learn, include clear sections, and use a professional tone.'
        : videoType === 'vlog'
        ? 'This is a vlog/lifestyle video. Keep the description personal, engaging, and build excitement.'
        : videoType === 'review'
        ? 'This is a review/opinion video. Structure it to summarize the subject, give clear verdicts, and engage readers.'
        : videoType === 'podcast'
        ? 'This is a podcast/interview video. Structure it around the guests, key topics discussed, and include timestamps for major segments.'
        : videoType === 'gaming'
        ? 'This is a gaming video. Include game name, play session highlights, and gaming community callouts.'
        : videoType === 'news'
        ? 'This is a news/commentary video. Be factual, clear, and include relevant context for viewers.'
        : 'This is an entertainment video. Be energetic, descriptive, and create intrigue.';

    const prompt = `${lengthInstruction} ${typeInstruction}

Video Title: ${title}
${channelName ? `Channel: ${channelName}` : ''}
${keyPoints ? `Key Topics Covered:\n${keyPoints}` : ''}

Generate a complete YouTube description including:

1. **Opening Hook** — First 2-3 lines (the most important part, visible without clicking "show more")
${includeTimestamps ? '2. **Video Chapters** — Suggested timestamps with chapter titles (follow YouTube chapter format: 0:00, 0:30, etc.)' : '2. **Section Headers** — Key sections with headers'}
3. **Full Description Body** — Engaging description with key points, value proposition, and narrative
4. **Call-to-Action** — Subscribe prompt, like/comment requests, related video CTA
${includeHashtags ? '5. **Hashtags** — 10-15 relevant hashtags formatted for YouTube' : ''}
${channelName ? `6. **Social Links** — Placeholder social media and website links section` : ''}

Format the output so it can be copy-pasted directly into YouTube Studio.`;

    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
      temperature: 0.8,
    });

    const output = completion.choices[0].message.content || 'No output generated.';
    return NextResponse.json({ output });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Generation failed' }, { status: 500 });
  }
}
