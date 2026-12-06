---
title: "Personal Ops III: I Almost Turned It Off"
slug: personal-ops-iii
date: 2026-12-03T23:30:00+02:00
summary: "In November I told my own bot I was turning it off. The fix wasn't a smarter bot. It was making input easy, and admitting what the thing was never going to do."
description: "Why I nearly shut down Personal Ops, my self-hosted Telegram accountability bot: rigid input, tap-heavy approvals, corrections that went wrong. Moving it behind an MCP server, keeping the deterministic core, and what it still can't do."
categories: ["Tech & Tools"]
tags: ["productivity", "AI", "LLM", "MCP", "Telegram", "self-hosted", "personal-knowledge-management", "accountability-systems", "executive-function"]
draft: false
series:
  - personal-ops
series_order: 3
featuredImage: meal-as-form.jpg
featuredImageAlt: "Sepia ink sketch of a sandwich on a plate feeding a chain of speech bubble, voice waveform, checkbox forms, a multiple-choice card and rubber stamps, with a loop of forms circling back, before a dotted line reaches a closed ledger"
seo:
  images: ["meal-as-form.jpg"]
---

## "I'm Going to Turn You Off, Man"

This is the last check-in I sent Personal Ops before I almost killed it, on November 10th:

> *"I see that the integration I did with {{< tooltip term="Habitify" key="habitify" def="A habit-tracking app: you tick off daily habits and it keeps the streaks." >}} is not working and I don't plan on logging habits in two places, so I'm not going to do it here. [...] I'm not planning on continuing with this whole thing, so I'm going to turn you off, man."*

The bot logged it. Tagged it `#checkin`, even. Very professional.

I didn't actually turn it off. I just stopped talking to it. September had about a dozen check-ins, October about the same, November had five, and then nothing for three weeks. The repo tells the same story: 108 commits in June, 2 in November.

The annoying part is that I predicted this. In [the first post](/post/personal-ops/) I quoted my own [Elul postmortem](/post/elul-5783-postmortem/): the system "required too much of me to operate," and friction compounds. That was the whole reason I built the bot. Then I built a bot that required too much of me to operate.

## What Went Wrong

Nothing was broken, exactly. It was rigid.

I couldn't push back. If it proposed an agenda and I said "no, do this first," there was no back-and-forth, just commands. If the plan changed at noon, the bot didn't change with it.

Corrections were worse. I'd fix one item in Telegram and something next to it would get mangled. In [part two](/post/personal-ops-ii/) I wrote about a voice note that became an agenda item literally called "whatever I missed." I fixed that one. The general problem was still there: I talk the way people talk, and the router was built for the way commands are typed.

And the approve loop. Voice note, wait for the transcript, wait for the classifier, and if it wasn't sure, a category picker on the message. Tap. Confirm. Tap. Every one of those steps made sense on its own. Together they made logging a meal feel like filing a form.

{{< mermaid >}}
flowchart TD
  V["Voice note in Telegram"] --> W["Whisper transcription"]
  W --> E["Transcript echoed back"]
  E --> C{"Classifier sure?"}
  C -- yes --> R["Regex router"]
  C -- no --> P["Category picker on the message"]
  P -->|tap| R
  R --> L[("Ledger")]
  R -.->|"'whatever I missed'"| X["Wrong item on the agenda"]
  L --> F["I correct it in Telegram"]
  F -.->|"touches the wrong entry"| X
  X --> F
{{< /mermaid >}}

That loop at the bottom is where most of my evenings went.

## Was Being LLM-Shy the Mistake?

When something you built isn't working, the tempting thought is that the whole premise was wrong. Mine was "AI at the edges, deterministic core": the LLM can help get things in and out, but it never owns the facts. Streaks, counts and history are code, not vibes. I'd rejected an agent framework over it.

So I wondered if I'd just been stubborn, and if I should hand the whole thing to an agent and let it figure it out.

I don't think so. The core was fine. The weight graph was fine. The append-only history was fine. What I'd done was make the edge as rigid as the core. The interface was the problem.

## What Changed

The ledger stayed. The front door changed.

Personal Ops is now an {{< tooltip term="MCP" key="mcp" def="Model Context Protocol: an open standard that lets an AI assistant like Claude call tools and read data in programs outside itself." >}} server. It went read-only on December 1st and got write tools on the 2nd. So I talk to it through Claude, like I'd talk to a person: "what's on today," "push that to Sunday," "I had a tuna salad for lunch." Claude calls a tool, the tool writes an event, the deterministic code does the counting. Corrections aren't edits anymore. They're new events that point at the old ones, so a fix can't quietly break the entry next to it.

Telegram is still there, for quick capture when I don't want a conversation. And unsure classifications don't stop me anymore. They get logged with a best guess and reviewed once, in the evening, in one message.

{{< mermaid >}}
flowchart TD
  T["Telegram: quick capture"] --> D
  CL["Conversation with Claude"] --> M["MCP tools"]
  M --> D["Deterministic core"]
  D --> EV[("Append-only events")]
  EV --> L[("Ledger: streaks, counts, agenda")]
  L --> M
  H["Habitify: habits"] --> L
  U["Unsure tags"] --> B["One evening review"]
  T --> U
{{< /mermaid >}}

Habits live in Habitify now. That's the one I [gave up](/post/personal-ops-ii/) in August, and the half-working sync is what set off the "turn you off" message in the first place.

A lot of what I built is redundant now: the classifier tuning, the pre-routing layer, a lot of regex. I don't think it was wasted. Building it is how I learned where the lines are.

{{< join-channels >}}

## Input Should Be Easy

If I had to put the whole thing in one sentence: input should be easy.

Be as strict as you want about what goes into the ledger. That's the point of a ledger. But getting it in there has to take no effort, or you stop doing it. I knew that in 2023. I wrote it down. I even wrote it into the bot's own review rules:

> *A review is successful if I am more willing, not less willing, to check in again tomorrow.*

Then I let the strictness leak out into the interface, and I did exactly what I said I'd do. I stopped. By my own test, November was a failure.

## What It Can't Do

There are also things I thought it would do that it doesn't.

I thought I'd be able to quantify how I'm progressing. It turns out progress isn't something you can just quantify. If you have a hundred thousand little data points, the fact that you're keeping them is not enough. When push comes to shove, Personal Ops is not a data tool, as I thought it might be.

I also thought, honestly, that I could offload some executive function to it. That was kind of the pitch. I wrote [a short Daily Derja post](https://dailyderja.com/blog/thinking-as-exercise/) about where that ended up. Thinking turns out to be more like exercise. You don't want to hand it off.

So where's the line? I don't have a clean one. Some days I use AI to fake my way through a conversation in Arabic. Would I learn faster without it, from the stress? Maybe. Or maybe I'd just stop. And the edge keeps moving. If yesterday all I could say was *{{< tooltip term="ahlan, kifak" key="ahlan-kifak" def="Levantine Arabic: “hi, how are you?”" >}}*, and today I can hold five minutes, then at minute ten I'm leaning on it again. That's not going backwards. The best check I've got is whether I can do alone now what I needed help with last month.

## The Question

Here's the thing Personal Ops really can't do. It can give me all the answers, but it can't tell me what the question is.

My theory when I built it was that with enough data, the questions would ask themselves. Plot enough stuff and the holes show up, and then you go, okay, what is this big hole doing here?

I didn't just think that. I wrote it into the spec, back in June:

> *The system watches the data and surfaces patterns as insight, not instruction [...] Day types are **revealed from data, not imposed by the app.***

And further down, the last item on the roadmap, learning the rules from the data: *"The payoff of the data collection. Cannot be built before the data exists."*

Six months later, the data exists. I never actually tested the theory. And I'd already written down, in [Don't Clip Your Wings](/post/clipping-your-wings/), a pretty good reason it might not work:

> *My logs are crisis-weighted. I log more when something is emotionally heavy, ambiguous, broken, painful, or unresolved. Ordinary flow is underrepresented.*

So I don't even know if I'm collecting the right stuff to find the holes. It's still a theory.

What I can test is a smaller version. Code flags something odd, like a streak that breaks, a number that jumps, or two things that keep showing up together. Then it asks me, "Is this relevant?" I say "eh, noise," or "that's worth a closer look." The system does the noticing, and I do the choosing. That's on the task list, marked aspirational, which is my way of saying I'll probably miss it.

A small example from tonight. On a walk I'd just moved my "in bed by 11" habit to midnight. That made sense when I was getting up at 5:30, and I'm not anymore. Then I asked it what else I'm never doing. It pulled the streaks. Tidying for ten minutes has never gone past two days. {{< tooltip term="Anki" key="anki" >}} was at zero, but it had been at 34 in a row. That one's a lapse, not a never, and I know why: my lesson pipeline makes way too many cards. The system didn't know any of that. It just showed me the miss.

Maybe that's the right question to build toward: what's going on in my life that's worth paying attention to? The system can bring up candidates. I'm the one who says which.

*Personal infrastructure, third time. Still friction. Less of it.*
