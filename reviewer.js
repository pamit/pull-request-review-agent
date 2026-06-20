import dotenv from "dotenv";
dotenv.config();

import fs from 'fs';

const PROMPT = fs.readFileSync('./prompt.md', 'utf8');
const ANTRHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const GOOGLE_AI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';
const GOOGLE_AI_API_KEY = process.env.GOOGLE_API_KEY;
const OLLAMA_URL = 'http://localhost:11434/api/chat';

export async function reviewPullDiff(diff) {
  const response = await reviewWithAnthropic(diff);
  console.log("AI response received");
  return response;
}

async function reviewWithGemini(diff) {
  console.log(`Calling Gemini for pull request review...`);

  const response = await fetch(GOOGLE_AI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": GOOGLE_AI_API_KEY
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: PROMPT }]
      },
      contents: [
        {
          role: "user",
          parts: [{ text: `Please review this pull request diff:\n\n${diff}` }]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json" // FORCE THE MODEL TO RETURN PURE JSON
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to call Gemini: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini returned an empty or unexpected response structure.");
  }

  try {
    return JSON.parse(text.trim());
  } catch (parseError) {
    console.error("Failed to parse Gemini output as JSON. Raw text was:", text);
    throw parseError;
  }
}

async function reviewWithOllama(diff) {
  console.log(`Calling local Ollama for pull request review...`);

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gemma4",
      stream: false, // Get full response at once, `true` for streaming.
      messages: [
        { role: "system", content: PROMPT },
        { role: "user",   content: `Please review this pull request diff:\n\n${diff}` }
      ],
      options: {
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to call Ollama: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const text = data.message?.content;

  if (!text) {
    throw new Error("Ollama returned an empty or unexpected response structure.");
  }

  try {
    return JSON.parse(text.replace(/```json|```/g, "").trim());
  } catch (parseError) {
    console.error("Failed to parse Ollama output as JSON. Raw text was:", text);
    throw parseError;
  }
}

async function reviewWithAnthropic(diff) {
  console.log(`Calling Anthropic for pull request review...`);

  const response = await fetch(ANTRHROPIC_URL, {
    method: "POST",
    headers: {
      "User-Agent": "github-pull-request-review-agent",
      "Content-Type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": ANTHROPIC_API_KEY
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system: PROMPT,
      messages: [
        {
          role: "user",
          content: `Please review this pull request diff:\n\n${diff}`
        }
      ]
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to call Anthropic: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  if (!data) {
    throw new Error("Anthropic returned an empty or unexpected response structure.");
  }

  try {
    return JSON.parse(data.content[0].text);
  } catch (parseError) {
    console.error("Failed to parse Anthropic output as JSON. Raw text was:", text);
    throw parseError;
  }
}
