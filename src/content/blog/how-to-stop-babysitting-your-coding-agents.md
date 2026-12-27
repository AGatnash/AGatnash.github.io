---
title: "How to get 10x more done with your coding agents"
author: Ahmed Gatnash
pubDatetime: 2026-12-27T21:20:00Z
featured: false
draft: false
tags:
  - AI
description: "Six things I learnt from Theo Browne about getting more out of coding agents"
---
Theo Browne is the founder of T3 Code, an open-source tool for running coding agents, and a bunch of other open-source projects. I’ve been recommending his videos for months, and a few of his tricks have changed how I work. So I had Claude go through all 112 YouTube videos he published over the last six months, plus parts of the T3 Code source. I wanted to pull out his core advice and see how he gets so much out of running agents in parallel - he goes through tens to hundreds of thousands of dollars’ worth of tokens a month.

The common thread across the videos is that writing code has gotten cheap, while human attention remains scarce. As Theo puts it, “[Agents can be multi-threaded. Humans are single-threaded](https://www.youtube.com/watch?v=D8PikZ1KhUo&t=2701s).”

If you double the number of agents you’re running and end up spending twice as long checking their work, you’ve got yourself a full-time job in code review. That’s tedious, mentally taxing, and doesn’t scale. The trick is to get more useful work out of each hour of your attention. That means giving agents the tools to catch their own mistakes. Once you aren’t checking every step, you can also attempt much bigger things.

Here are the six principles that stood out.

## 1. Be more ambitious, and tell the agent to be

Ask for more than feels reasonable. Theo wants people to push agents to do [things that shouldn’t be possible](https://www.youtube.com/watch?v=DkNUoPbqdQ4&t=0s), an argument prompted by a tweet from [Lauren](https://x.com/poteto), an engineer at ~~Cursor~~ ~~X~~ ~~SpaceXAI~~ SpaceXSI. His theory is that a model told only to fix something takes the safe route, while [words like “ambitious”](https://www.youtube.com/watch?v=FsDUOUV9Vs8&t=3420s) push it further. When a target is met, ask what’s next. A huge result doesn’t have to ship. When he wanted his phone app to reopen faster, one attempt [reached 36,000 lines](https://www.youtube.com/watch?v=DkNUoPbqdQ4&t=990s) and was never merged, but it proved the speed-up was possible, and most of the gain went in as a change of roughly 300 lines.

## 2. Make it measurable, then let the agent climb

Before asking for a big improvement, have the agent build a way to measure it. With a number to improve, it can try things and see for itself what worked, without waiting for you. One model told Theo the phone app speed-up couldn’t be done, but it had [never measured the problem he reported](https://www.youtube.com/watch?v=DkNUoPbqdQ4&t=960s). Another model cut the reopening time from 4.5 seconds to 0.7. Choose the measure carefully, because the agent will chase whatever you give it. Set a limit too, like five rounds or a time cap, because newer models rarely stop at the right place on their own. One of Theo’s open-ended tasks [ran for four days](https://www.youtube.com/watch?v=ezKv7ToxU60&t=1261s) without him noticing.

## 3. Stop the same mistake happening twice

When an agent gets something wrong, the obvious fix is to tell it not to do that again. But an instruction only works if the agent follows it, so Theo leaves that until last. He tries three things, in an order he credits to Lauren, too:

1. **Make the mistake impossible.** T3 Code’s web, desktop and phone apps all [share the same code for loading data](https://www.youtube.com/watch?v=Jf54k7tFeEc&t=1831s), so a mistake can’t hide in just one of them.
2. **Add an automatic check.** Theo cut the amount of data the app sends, but it started creeping back up within days. So he added a check that rejects any change that pushes it too high. Now [agents see the failure and fix it](https://www.youtube.com/watch?v=Jf54k7tFeEc&t=1681s) before telling him they’re finished.
3. **Only then, write an instruction.**

To find out which mistakes to fix first, have an agent read your past sessions and count what went wrong. And when a new model comes out, clear out your old instructions, because [workarounds can hold a newer one back](https://www.youtube.com/watch?v=r_dw-1109Ag&t=1920s).

## 4. Demand evidence from the running product

When your agent finishes work, the first thing you’re probably going to do is open up what it built and test it yourself. So have it do that for you first - a passing test alone proves little, because it may never have exercised the broken path. Ask for a before-and-after screenshot, a video, or a check that fails on the old version and passes on the new one. You still have to look at the evidence - agents have sent Theo [videos that show the feature failing](https://www.youtube.com/watch?v=0wemf5SZkW4&t=1380s) - but this eliminates a lot of wasted verification time.

## 5. Make mistakes cheap to undo

Checking comes first - Theo guesses that 80-90% of his tokens go on verifying code, not writing it. But [something broken will always get through](https://www.youtube.com/watch?v=hiI0Vk4NgeY&t=2551s), however strict your process is. Past a certain point, another approval step slows down every good change and only makes a bad one slightly less likely. So he puts the effort into recovering quickly: try a change on a few people first, make it easy to switch off, and be able to go back to the last working version in one step. If undoing a mistake takes [more than about 15 seconds](https://www.youtube.com/watch?v=D8PikZ1KhUo&t=1890s), he says you probably shouldn’t be vibe coding at all yet.

## 6. Have different models review each other’s work

An agent told to make a change behaves differently from one told to find what’s wrong with it, so make reviewing a separate job. Then give that job to models from different companies, because they’re trained differently and notice different things. Theo says using two models from the same family is like [asking the same person at different times of day](https://www.youtube.com/watch?v=TWoS5Nmyoc8&t=361s).

His “council” skill sends work to three models from three companies. They can run the code as well as read it, and each gives it a score out of 10. The agent keeps fixing until they all reach the bar he set, often 9.5, and only then comes back to him. He says he can now merge [about 80% of changes](https://www.youtube.com/watch?v=TWoS5Nmyoc8&t=1591s) as soon as he sees them. It works beyond code too: he used it to redesign T3 Code’s interface.

The catch is that reviewers always find something. One change that should have been about 1,000 lines [grew past 20,000](https://www.youtube.com/watch?v=TWoS5Nmyoc8&t=1321s) as the agent tried to satisfy them all. So cap the rounds, and tell the agent to stop if it’s going in circles. It also burns through tokens, so he only recommends it if you’re on a subscription.

## My takeaways

The most important lesson is to be more ambitious; the world as we knew it has changed forever, and we now have the power to do incredible things. I’m not a software engineer; the most code I’d ever written was websites, small scripts, and MATLAB simulations, but this year I built a SaaS for criminal barristers. At a recent hackathon I built an isolated lab where an AI agent attacks a test system, with a way to record what defenders would see, in order to study what those logs can reveal about the attacker. The lab enables the entire experiment to be automated, repeating under different conditions to generate different data.

Bigger projects only work if you’re not the one checking every step. AI keeps getting cheaper and my attention doesn’t, so I’d rather spend tokens than time. I have my own version of Theo’s council: Claude and GPT both review the work, and the agent fixes what they find before I look at it.

“Make it measurable, then let the agent climb” is a powerful idea, but the picture changes a lot in domains that are less verifiable than software. Much of my work is research and writing for people to read. There’s no clear score for an agent to improve against, and my taste is an essential input, so I need to stay in the loop more.

This article is an example. Claude went through all 112 videos and extracted the lessons, but its summary entirely left out Theo’s advice to be more ambitious, which has had the biggest impact on my work. I only noticed because I’d been watching the videos myself. That’s what I want to save my attention for.
