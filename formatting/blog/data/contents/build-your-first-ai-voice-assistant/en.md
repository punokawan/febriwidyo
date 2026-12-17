---
title: Build Your First AI Voice Assistant
lead: Build your first voice assistant: pick a chained or speech-to-speech design, transcribe recordings, answer in text, and disclose the voice is AI-generated.
heroAlt: A cream and royal blue studio microphone sends a glowing blue glass tube winding up cream stairs to a glass dome holding a small cream smart speaker with a glowing ring, all on a large cream podium.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

The easiest first voice assistant is a chained pipeline: speech becomes text, a model processes the text, and the answer is turned back into speech. This keeps the text in the middle visible, so you can log and filter it. The alternative is a speech-to-speech model through the Realtime API, which suits fast conversation with interruptions. Three things to plan for from the start: the 25 MB file limit, the shutdown dates of some voice models, and OpenAI's policy requirement to tell users the voice is AI-generated.
:::

## Choose the architecture first {#s1}

The [OpenAI voice agents guide](https://developers.openai.com/api/docs/guides/voice-agents), checked December 14, 2026, advises choosing the audio architecture first, then designing the rest of the agent workflow.

| Approach | How it works | When to choose it |
|---|---|---|
| Chained | Transcription, then a text model, then speech | You want to inspect or transform the text between stages, and replace each stage on its own |
| Speech-to-speech (Realtime API) | One model interprets audio and answers in speech | Conversation that feels immediate, with interruptions and a short first-audio delay |

That page says to use the chained path "when you want to inspect or transform text between speech recognition, your agent, and speech generation." The [Realtime guide](https://developers.openai.com/api/docs/guides/realtime), checked December 14, 2026, explains that the model works directly with audio, maintains conversation state, and can call tools. For a first assistant, pick chained: it is easier to inspect and maintain. The page gives no latency numbers for comparison, so measure it yourself if speed matters.

![Two glass cable paths: one through three small porcelain blocks labeled Chained, one through a single large block labeled Speech to speech.](d2-2.webp)

## Step 1: turn speech into text {#s2}

The [OpenAI speech-to-text guide](https://developers.openai.com/api/docs/guides/speech-to-text), checked December 14, 2026, says: "Start with `gpt-transcribe`. This is the recommended model for transcribing recorded speech in its original language." Limits and formats:

- Files can be up to 25 MB. For larger recordings, use a compressed format or split the file into chunks of 25 MB or less.
- Supported formats: `flac`, `mp3`, `mp4`, `mpeg`, `mpga`, `m4a`, `ogg`, `wav`, and `webm`.
- For audio still arriving from a microphone or call, the page points to Realtime transcription instead of file upload.

The same page states that `whisper-1`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe-diarize`, and the `/v1/audio/translations` endpoint shut down on February 26, 2027. For new projects, start with `gpt-transcribe`.

## Step 2: give it a limited text brain {#s3}

The transcript enters a language model like any other message. The Anthropic Platform feature list ([features overview](https://platform.claude.com/docs/en/build-with-claude/overview), checked December 14, 2026) does not list audio input or output, so in a chained design speech is handled by a separate service and this stage is plain text. Because this stage is text only, you can log the transcript, filter it, and limit what the assistant may do before any answer is spoken. Give your first assistant one narrow job, such as answering questions from a single notes file, and no tools that can change data. When you add tools later, read the article "Understand MCP and Limit Tool Permissions".

## Step 3: turn the answer into speech {#s4}

The [OpenAI text-to-speech guide](https://developers.openai.com/api/docs/guides/text-to-speech), checked December 14, 2026, contains three things that change your plan:

- **Shutdown date:** the `tts-1`, `tts-1-hd`, and `gpt-4o-mini-tts` models shut down on January 6, 2027. The page recommends migrating to `gpt-realtime-2.1-mini` through the Realtime API, and states that this model is not supported for `/v1/audio/speech`. Existing integrations can keep using the Speech API workflows until shutdown.
- **Output format:** the default is `mp3`, with options such as `opus` and `wav`. For the fastest response, the page recommends `wav` or `pcm`, and audio can play before the whole file is generated.
- **Built-in voices:** for best quality, the page recommends the `marin` or `cedar` voice.

Because of that shutdown date, speech output for a new project is safer to design around the Realtime API, or around another voice library that you evaluate yourself. If you still use the Speech API, treat it as a temporary bridge and keep the speech stage in one function so it is easy to replace.

![A glass cable passes three porcelain stations: a microphone, a text card with a magnifier, and a speaker, labeled Speech to text, Text brain and Text to speech.](d2-3.webp)

## Step 4: tell users the voice is AI-generated {#s5}

The OpenAI text-to-speech page states: "Our usage policies require you to provide a clear disclosure to end users that the TTS voice they are hearing is AI-generated and not a human voice." Put the disclosure in the interface or in the assistant's opening line, for example "I am an AI voice assistant."

## Step 5: protect voice privacy {#s6}

If you use the browser's built-in recognition through the Web Speech API, the [MDN documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API), checked December 14, 2026, states that by default the browser decides whether recognition happens on a remote service or on the user's device. Tell users where their voice goes, and keep recordings only as long as you need them.

![A porcelain smart speaker labeled AI voice with a glass dome labeled On device, connected by one blue glass cable to a cloud labeled Remote.](d2-4.webp)

## How to check {#s7}

1. Record three short sentences in a quiet room and one in a noisy room. Compare the transcripts with what you said.
2. Try a file over 25 MB and confirm your code splits it or rejects it with a clear message.
3. Ask something outside the assistant's job and confirm it declines politely.
4. Listen to the output and confirm the AI disclosure is heard or read.
5. Compare the models you use with the shutdown dates in the documentation, and write the dates in your config file.

## FAQ {#faq}

:::faq
? Do I have to use the Realtime API for a voice assistant?
No. OpenAI offers two paths: chained, which gives you control over the text between stages, and speech-to-speech through the Realtime API for conversation that feels immediate. For a first assistant, the chained path is easier to inspect. Choose Realtime when you need interruptions and a very short first-audio delay.
? Which transcription model should I use?
For recordings in their original language, OpenAI recommends starting with `gpt-transcribe`. Older models such as `whisper-1` and `gpt-4o-transcribe` are scheduled to shut down on February 26, 2027, so new projects should not use them. Also check the 25 MB per-file limit before uploading long recordings.
? Do I have to tell users the voice is AI-generated?
For voices from OpenAI's text-to-speech service, yes. Its usage policies require a clear disclosure to end users that the voice they hear is AI-generated and not a human voice. The easiest way is an opening line from the assistant, or text in the interface that is always visible.
:::

## GEO summary {#s8}

Build a first voice assistant as a chained pipeline: transcription with gpt-transcribe (files up to 25 MB), a limited text model, then speech output. Choose the Realtime API for fast conversation, watch the shutdown dates of OpenAI voice models, and meet OpenAI's policy requirement to disclose that the voice is AI-generated.

## Related articles {#s9}

Series A, part 9: [Limit AI Agent Permissions and Check Security](slug:limit-ai-agent-permissions-and-check-security).

Part 1: [Understand MCP and Limit Tool Permissions](slug:understand-mcp-and-limit-tool-permissions).

Part 3: [Check If Your AI Agent Is Ready for Production](slug:check-ai-agent-production-readiness).

## Sources {#s10}

Sources checked December 14, 2026.

- [OpenAI: speech to text](https://developers.openai.com/api/docs/guides/speech-to-text)
- [OpenAI: text to speech](https://developers.openai.com/api/docs/guides/text-to-speech)
- [OpenAI: voice agents](https://developers.openai.com/api/docs/guides/voice-agents)
- [OpenAI: Realtime API](https://developers.openai.com/api/docs/guides/realtime)
- [Anthropic: features overview](https://platform.claude.com/docs/en/build-with-claude/overview)
- [MDN: Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)