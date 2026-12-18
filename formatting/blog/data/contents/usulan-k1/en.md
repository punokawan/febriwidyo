---
title: Meeting Notes and Voice Recording Agent That Outputs Actionable Task Lists
lead: Upload a mixed Indonesian and English meeting recording or transcript and get decisions, tasks, owners, and deadlines ready to paste into Trello, Notion, or Sheets.
heroAlt: A coral microphone on a cream podium linked by a glowing glass tube to a notebook and gold pen, with a small robot standing beside it.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K2
nextText: Next: a daily email and news digest bot on your own VPS, hardened against prompt injection.
nextBtn: Read K2
nextHref: slug:usulan-k2
---

:::quick
## Quick summary

1. The flow has two stages: recording to transcript, then transcript to a JSON task list with five fixed columns.
2. Every task must carry the original quote and a verify flag, so you can check it in one minute before it goes to the team board.
3. The older OpenAI transcription models shut down on Feb 26, 2027, so use gpt-transcribe, not whisper-1.
:::

A meeting that ends without a clear task list almost always has to be repeated. This small agent turns a recording or transcript into tasks that have an owner and a deadline. All model names and dates below were checked on Dec 18, 2026 and change quickly, so check the official pages before you set it up.

## The two-stage flow {#s1}

1. **Voice recording to transcript.** Send the audio file to a transcription model. For meetings that mix Indonesian and English, keep the text as spoken and do not translate it yet.
2. **Transcript to tasks.** Send the transcript to an LLM with a strict schema and ask for JSON output.
3. **Human check, then paste.** Review the list briefly, then copy it to Trello, Notion, or Sheets.

Use the transcription model **gpt-transcribe**. According to the OpenAI deprecations page (checked Dec 18, 2026), whisper-1, gpt-4o-transcribe, and gpt-4o-mini-transcribe were deprecated on Aug 26, 2026 and shut down on Feb 26, 2027. The snapshot gpt-4o-mini-transcribe-2025-03-20 shuts down earlier, on Feb 1, 2027.

![A two-stage path on a cream porcelain podium with a coral edge: a microphone Voice Recording, a scroll Transcript, a file JSON Tasks, then a board reading Trello / Notion / Sheets, joined by coral glass pipes.](resep1-2.webp)

## A task schema with five columns {#s2}

Ask the model to fill the same five columns for every task:

| Column | Content |
|---|---|
| Task | The work to be done, one sentence |
| Owner | The name of the person responsible, or empty if not mentioned |
| Due Date | The deadline mentioned in the meeting, or empty |
| Quote | The original quote from the transcript behind the task |
| Verify Flag | true when a name or date is unclear and needs checking |

Example output for one task:

```json
{
  "task": "Send the proposal draft to the client",
  "owner": "Dewi",
  "due_date": "2027-01-15",
  "quote": "Dewi, please send the proposal draft before the fifteenth.",
  "verify_flag": false
}
```

Write in the prompt: "Do not guess. If the owner or date is not mentioned, leave it empty and set verify_flag to true." That stops the model from inventing names or deadlines.

![A frosted glass schema card leaning on a podium with five columns: Task, Owner, Due Date, Quote, and Verify Flag.](resep1-3.webp)

## A one-minute human check {#s3}

Do not paste the model output straight to the team board. Open the list, then:

1. Sort so rows with verify_flag true appear at the top.
2. Match the Quote column against the transcript. If a quote is not in the transcript, delete that task.
3. Fill in the empty owners and deadlines.
4. Only then copy to Trello, Notion, or Sheets.

![A task list passes through a magnifying glass labeled 1-Min Human Check toward a porcelain board, Team Board.](resep1-4.webp)

## How to check your agent {#s4}

1. Take a short recording whose content you know, then run the flow.
2. Count the tasks you remember and compare them with the output. Tasks the model drops or adds show the prompt needs work.
3. Check each quote against the transcript.
4. Make sure recordings with personal data are not sent without the meeting participants' consent.

## Notes that change the decision {#s5}

- Model names and shutdown dates change. Check the OpenAI deprecations page before choosing a model.
- Meeting recordings can hold confidential data. Ask the participants and check the provider's retention policy.

## Sources and attribution {#s6}

Official documentation (checked Dec 18, 2026).

- [OpenAI: deprecations](https://developers.openai.com/api/docs/deprecations)

## FAQ {#faq}

:::faq
? Which transcription model should I use?
Use gpt-transcribe. According to the OpenAI deprecations page (checked Dec 18, 2026), whisper-1, gpt-4o-transcribe, and gpt-4o-mini-transcribe shut down on Feb 26, 2027, and the replacement is gpt-live-transcribe or gpt-transcribe. Check that page again before you set things up.
? How do I handle meetings that mix Indonesian and English?
Keep the transcript as spoken without translating it. Then ask the model to write the tasks in the language you choose, and require the Quote column to hold the original quote so you can match it against what was said in the meeting.
? Why do I need a Verify Flag column?
A model can mishear names or dates, especially on noisy recordings. This column marks uncertain rows, so the one-minute human check can focus on those rows first before the list reaches the team board.
? Can I paste the list straight into Trello, Notion, or Sheets?
It is better not to. First review the rows with a verify flag and match the quotes against the transcript. Then copy the result. This check is short, but it stops wrong tasks or the wrong owner from reaching the team board.
:::
