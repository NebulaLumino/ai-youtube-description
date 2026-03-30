import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { title, videoType, keyPoints, includeTimestamps, includeHashtags, descriptionStyle, channelName } =
      await req.json();

    if (!title) {
      return NextResponse.json({ error: "Please provide a video title." }, { status: 400 });
    }

    const lengthInstruction =
      descriptionStyle === "short"
        ? "Generate a concise description (~150-200 words). Cover the essentials: hook, summary, and call-to-action."
        : descriptionStyle === "detailed"
        ? "Generate a comprehensive description (400-600 words). Cover hook, detailed summary, timestamps, key topics covered, audience takeaway, and CTA."
        : "Generate a medium-length description (200-400 words). Cover hook, summary, timestamps, hashtags, and CTA.";

    const typeInstruction =
      videoType === "tutorial"
        ? "This is a tutorial/educational video. Emphasize what viewers will learn, use a clear step-by-step framing, and highlight the value of watching till the end."
        : videoType === "vlog"
        ? "This is a vlog/lifestyle video. Keep it casual and personal, build excitement, and make viewers feel like they were there with you."
        : videoType === "review"
        ? "This is a review/opinion video. Cover what was tested, key pros/cons, who it's for, and your honest verdict."
        : videoType === "podcast"
        ? "This is a podcast/interview video. Frame it as a conversation, highlight guest credentials if applicable, and tease key moments."
        : "This is a general/entertainment video. Make it punchy, exciting, and draw viewers in immediately.";

    const prompt = `You are a YouTube SEO expert and content strategist. Generate a compelling YouTube video description.

**Video Title:** ${title}
**Channel Name:** ${channelName || "Your Channel"}
**Video Type:** ${typeInstruction}
**Description Length:** ${lengthInstruction}
**Include Timestamps:** ${includeTimestamps ? "Yes — generate realistic timestamps based on typical content structure." : "No timestamps needed."}
**Include Hashtags:** ${includeHashtags ? "Yes — generate 5-8 relevant YouTube hashtags at the end." : "No hashtags."}

**Key Points / Topics to Cover:**
${keyPoints || "Highlight the main topics and value propositions of this video."}

Guidelines for the description:
- LINE 1: A compelling 1-2 sentence hook that makes someone click (the first 100 characters are crucial)
- NEXT: A 2-4 sentence paragraph summarizing what this video is about and why people should watch
- If timestamps included: List 4-8 logical chapter markers in [0:00] format
- KEY sections: "What you'll learn", "Who this is for", or similar structured sections work great
- END with a clear call-to-action (like the video, subscribe, comment)
- If hashtags: list them on a new line at the very bottom
- Tone: conversational, energetic, authentic — like a real YouTuber
- Include 1-2 line breaks between sections for readability (YouTube strips double newlines)

Return the full description as plain text, formatted exactly as it should appear on YouTube.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content:
            "You are a YouTube growth expert. You know exactly what makes descriptions rank, get clicked, and convert viewers into subscribers. You write like a successful creator — punchy, authentic, and conversion-focused.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 1500,
    });

    const description = completion.choices[0]?.message?.content?.trim();

    if (!description) {
      return NextResponse.json({ error: "Failed to generate description." }, { status: 500 });
    }

    return NextResponse.json({ description });
  } catch (error: unknown) {
    console.error("Description generation error:", error);
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
