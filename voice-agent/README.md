# Prefab Homes AI phone line

An AI assistant that answers the phone, answers general questions about the homes, takes the caller's details, puts urgent callers through to a person when you allow it, and reports every call to the admin panel and the forms inbox.

## How it fits together

```
Caller ── UK number (Twilio) ── ElevenLabs assistant ── optional hand-over to your phone
                                      │
                                      │ when the call ends
                                      ▼
                  Prefab server (Hetzner): /api/voice/post-call
                       ├─ saves the call (summary, details, transcript)
                       ├─ emails the forms inbox from the business Gmail account
                       └─ serves the admin panel: Calls and Phone assistant tabs
```

- The call itself depends only on Twilio and ElevenLabs. If our server is down, callers are still answered. The report arrives when ElevenLabs retries, and every 15 minutes the server also asks ElevenLabs for any call it missed and stores it.
- The server, its database and how to set it up are in [deploy/README.md](../deploy/README.md). This guide covers the phone line.
- Hours, hand-over and the team's notes are edited in the admin panel and written into the assistant when you press Save.

| Where | What |
|---|---|
| `prompt.md` | How the assistant behaves on a call |
| `knowledge/company.md` | What it may say about the company, prices, planning, timescales |
| `knowledge/homes.md` | Every model, size and guide price. Generated from `src/data/houses.ts`; do not edit by hand |
| `agent.config.mjs` | Name, greeting, voice model, language model, what is collected from each call |
| `scripts/setup.mjs` | Creates or updates the assistant in ElevenLabs |
| `server/src/calls.ts`, `postcall.ts`, `catchup.ts` | Storing calls, the webhook, the missed-call check |
| `server/migrations/` | The database tables |
| `server/dev/`, `server/test/` | A local preview with sample calls, and the checks |

## Settle these before going live

The website disagrees with itself in places. The assistant has been given the version in the house data (the detailed model pages) and told not to repeat the rest. Check each line and correct `knowledge/company.md` or the site.

1. **Prices.** The model pages run from £39,960 (Nordy 24) to £675,361 (Modular Home X23). The FAQ page says homes "start from £275,000".
2. **What a price covers.** The model pages list a structural package with foundations, bathrooms, heating and utilities excluded (and kitchens and internal finishes excluded on some ranges). The FAQ describes turnkey packages with a fitted kitchen, bathrooms and smart home systems.
3. **Assembly time.** Model pages say 4 to 8 weeks on site. About, Technology and FAQ say 3 to 5 days, and the home page says 5 to 7 days.
4. **Windows.** Model pages say PVC double glazing. About, Technology and FAQ say triple glazing.
5. **Opening hours.** Contact page: Monday to Friday 8am to 6pm. Footer: Monday to Friday 8 to 5 and Saturday 10 to 4. The assistant starts on the Contact page hours; change them in the admin panel.
6. **Claims it will not make until you confirm them:** Passive House certification, heating bills under £600, "150+ homes delivered", "98% client satisfaction", the 10/40/40/10 payment schedule, finance partners, the 2-year and 1-year warranties (it does state the 10-year structural warranty).
7. **Skandy 130** is listed at 99.8 m² with four to five bedrooms, smaller than the Skandy 120 at the same price. Worth a look.
8. **Call-back promise.** The assistant says "usually within one working day".
9. **Bungalow, Smart and Modern-B** have no detail on the site beyond size and price, so the assistant passes questions on them to the team.
10. **The privacy policy** now has a section on recorded AI calls (section 9). Read it, and note the postal address on that page is still a placeholder.

## What it costs to run

Prices in US dollars, read from the providers' pricing pages on 3 December 2026. Check them when you sign up.

| Item | Price |
|---|---|
| ElevenLabs Creator plan | $22 a month, 275 call minutes included, 10 calls at once |
| ElevenLabs Pro plan | $99 a month, 1,238 minutes included, 20 calls at once |
| Extra minutes | $0.08 a minute on any plan. The model's thinking is billed on top: at the realtime model's token rates in realtime mode, or the language model's cost otherwise. Starting replies early (`speculative_turn`) adds a little to that |
| Twilio UK number | about $1.15 to $3.50 a month depending on type (Twilio's own pages disagree; the Console is right) |
| Twilio incoming calls | $0.01 a minute |
| Hand-over to a UK mobile | about $0.03 a minute extra while the caller is connected to you |
| Hetzner server | see [deploy/README.md](../deploy/README.md); it also runs the website and forms |

Example: 300 calls a month at 3 minutes each is 900 minutes. On Creator that is $22 plus 625 extra minutes at $0.08, about $72, plus about $10 to Twilio. Start on Creator and move to Pro when the minutes justify it.

## Set-up, in order

Start step 5 (the phone number) on day one: Twilio can take up to three days to approve it, and everything else can be built and tested meanwhile.

### 1. ElevenLabs account and voice

1. Create an account at elevenlabs.io and take the Creator plan.
2. Choose the voice. This decides more than anything else whether callers feel they are talking to a person. Voices > Voice Library, filter to English, British accent, Conversational. Shortlist three or four and play each one this line: "Oh, for your mum? That's a lovely idea. So the Nordy forty-two is about sixty-three and a half thousand." Pick the one that sounds like someone in an office, relaxed and mid-conversation, not a narrator or an advert. Avoid voices with very clean studio polish; a little warmth and breath sounds more real on a phone line. Prefer a library voice over a clone of your own: they respond faster. Add it to your voices and copy its Voice ID.
3. Create an API key: Developers > API Keys. Allow ElevenLabs Agents (read and write) and Workspace webhooks.

### 2. The secrets file

1. Copy `voice-agent/.env.example` to `voice-agent/.env`. Git ignores it.
2. Fill in the ElevenLabs API key and Voice ID.
3. Once the server is live (step 3), add `PUBLIC_URL`, the site's address, for example `https://prefabhomes.uk.com`.

### 3. The server

Follow [deploy/README.md](../deploy/README.md): buy the server, run the provisioning script, fill in `deploy/.env` (admin password, Gmail app password) and run `./deploy/deploy.sh`. The phone line only needs the server for call reports and emails; you can create the assistant and talk to it in the ElevenLabs dashboard before the server exists.

### 4. Create the assistant

1. Rehearse it. This shows the model, voice and greeting and changes nothing:

```bash
node voice-agent/scripts/setup.mjs --dry-run
```

2. Create it:

```bash
node voice-agent/scripts/setup.mjs
```

It uploads the knowledge, creates the assistant, connects the end-of-call reports (once `PUBLIC_URL` is set), and writes `ELEVENLABS_AGENT_ID` and `ELEVENLABS_WEBHOOK_SECRET` into `voice-agent/.env`.

3. Put those values on the server. The deploy script reads them from `voice-agent/.env`:

```bash
./deploy/deploy.sh
```

4. Talk to it: ElevenLabs dashboard > Agents > Prefab Homes phone assistant > Test. No phone number is needed for this.

### 5. The phone number (Twilio)

1. Create a Twilio account and add at least $20 of credit. A trial account cannot hold a real UK number.
2. Phone Numbers > Regulatory Compliance: create a bundle for a UK number. A business needs its name, registration number, website, address and a named representative. Local (01/02) and national (03) numbers need a UK address; a mobile (07) number accepts any address.
3. When the bundle is approved, buy a voice number. A local number for your area reads as an established local firm; an 03 number reads as national.
4. In ElevenLabs: Agents > Phone Numbers > Import from Twilio. Enter the number, your Twilio Account SID and Auth Token, then assign it to the assistant. ElevenLabs points the number at itself. Switch SMS off if the number cannot take texts.

### 6. Publish the admin panel and set the hours

1. The website and admin panel are on the server already (step 3).
2. Open /admin and log in with the admin password from `deploy/.env`. There are now three tabs: Submissions, Calls, Phone assistant.
3. Phone assistant tab: set the opening hours, the hand-over number and any notes, and press Save settings. System status should then show four "Ready" lines.

### 7. Test calls, then go live

Ring the new number and work through these. After each, open the call in the admin panel and read the transcript.

1. "How much is a Nordy 42 and what does that include?"
2. "Do I need planning permission for an annexe in my garden?"
3. "Can I speak to a real person?" during opening hours with hand-over on, then again with it off.
4. "Are you a robot?"
5. Give a name and an awkward email address and check it is read back correctly.
6. Ask something it cannot know: "Can you do it in green cladding by March?"
7. Pretend to be a supplier selling something.
8. Say nothing at all.
9. Interrupt it mid-sentence. It should stop at once and answer what you said, without starting its sentence again.
10. Ask for a discount, then for a total cost including foundations.
11. Talk the way a real caller does: trail off ("yeah, so... we were thinking..."), pause mid-thought, make a joke, sound a bit stressed. It should wait through the trailing off, fill a long think with a short "Mm, okay...", laugh at the joke, and slow down and soften when you sound stressed.

Have someone who has not heard it before ring it too, and ask them afterwards what felt off. Fix one thing at a time.

Then choose how callers reach it:

- **Make it the public number.** Replace +44 7495 788669 on the website and in Google Ads with the new number. Every call is answered by the assistant, which puts callers through to you when needed.
- **Or keep your mobile public** and forward to the assistant only when you do not pick up. On most UK mobiles dial `**004*` then the new number then `#`.

Do not do both with the same phone. If the assistant hands a call to a mobile that forwards unanswered calls back to the assistant, the caller goes round in a loop.

## Running it

- **Every call** appears under Calls with a summary, the caller's details, the transcript, the recording, pass or fail quality checks and a follow-up status you set. The same summary goes to the forms inbox.
- **Each week**, filter Calls by "Had a question it could not answer". Add the answers to `knowledge/company.md` (or to Notes for the assistant if they are temporary) and run the set-up script again.
- **Prices** come from the website data. After changing `src/data/houses.ts`, run the set-up script again.
- **Any change to the script, knowledge or config:** `node voice-agent/scripts/setup.mjs`. It updates the same assistant and keeps the hours, hand-over and notes from the admin panel.
- **A caller asks for their data to be erased:** open the call, tick "Also delete the recording and transcript held by ElevenLabs", and delete.
- **Recordings** are played from ElevenLabs and kept there 90 days (`retentionDays` in `agent.config.mjs`). Transcripts stay in the admin panel until you delete them.

## How human it sounds

Close to ChatGPT's voice mode, on a phone line. Built in:

- **Realtime mode.** ElevenLabs' equivalent of the model behind ChatGPT's voice mode: listening, thinking and speaking tuned as one for the shortest gap. If your account does not have it yet, the set-up script says so and uses GPT-6 Luna with ElevenLabs' fastest expressive voice instead. Run the script again later and it switches over.
- **An expressive voice** (Eleven v4 Turbo) that changes tone with the conversation: calmer with a worried caller, warmer with good news, a light laugh at a joke.
- **Turn-taking that listens to how people speak**, so "yeah..." trailing off is not taken as the end of a sentence, and replies are prepared while the caller is still finishing.
- **No dead air.** A reply that takes more than two seconds is covered by a short filler that fits the moment.
- **Callers can cut in at any point** after the greeting, and it stops and listens.
- **A quiet office in the background**, as a real office has. Switch it off with `backgroundSound: null` in `agent.config.mjs`.
- **A script written for talking**: short turns, British phrasing, reacting before answering, never the same opener twice, no call-centre stock phrases, numbers said the way people say them.

What to expect honestly:

- **Replies come in under a second most of the time.** People leave about a quarter of a second between turns, so a sharp listener can still notice the gap, especially after a long question.
- **Phone lines carry less sound than a phone app**, so any voice sounds a little flatter than in the ChatGPT app. That affects a person on the phone equally.
- **Callers know it is an AI from the first sentence.** ElevenLabs' terms require saying so before the conversation, and UK rules require saying the call is recorded. The aim is a conversation that feels as easy as talking to a person, not one that fools anyone. Many callers stop thinking about it after the first exchange.
- **It will sometimes mishear** an unusual name, an email address or a postcode. It is told to read these back, and never to guess.

If you want it sharper once it is live, one change at a time:

1. **Try another voice.** Still the biggest lever.
2. **Realtime Max instead of Mini** (`realtimeModel` in `agent.config.mjs`) if the "No invented facts" check starts failing. It thinks before answering, so it is a little slower.
3. **Route calls through Ireland instead of the US.** Twilio handles UK calls in the US by default, adding a transatlantic trip to every reply (very roughly a tenth of a second each way). In Twilio, set the number's inbound processing region to Ireland (ie1) and create an API key in the Ireland region; then in ElevenLabs re-import the number with region Ireland (ie1), edge location Dublin and that key. ElevenLabs only requires this for EU data residency, and a mismatch between the two sides breaks hand-over to a person, so test a hand-over straight after.
4. **`turn_eagerness: 'eager'`** answers sooner but talks over slow speakers more.

## Try it locally

Runs the real server code on this computer with made-up calls and form submissions, an in-memory database and no accounts:

```bash
node voice-agent/dev/local-backend.mjs
```

In a second terminal:

```bash
VITE_API_URL=http://localhost:8787 npm run dev
```

Open /admin and log in with the password the first command prints.

After changing anything in `server/`, run the checks:

```bash
cd server && npm test
```

## If something goes wrong

- **Phone assistant tab shows "Missing" or "Problem".** The line says which setting is absent or what ElevenLabs replied. Fix `voice-agent/.env` or `deploy/.env`, then run `./deploy/deploy.sh` again.
- **Calls are answered but nothing appears in the admin panel.** Look at the Log on the Phone assistant tab. "Signature does not match" means the server's `ELEVENLABS_WEBHOOK_SECRET` is not the one ElevenLabs holds: run `./deploy/deploy.sh` after the set-up script. No log line at all means ElevenLabs is not reaching the server: in ElevenLabs, Agents > Settings, check the post-call webhook points at `PUBLIC_URL` plus `/api/voice/post-call`. Missed calls still turn up within 15 minutes through the missed-call check, logged as "missed call check".
- **If the webhook step fails in the set-up script.** In ElevenLabs workspace settings create a webhook with HMAC authentication and that address, select it as the post-call webhook under Agents > Settings with the transcript event, copy its secret into `ELEVENLABS_WEBHOOK_SECRET` in `voice-agent/.env`, and run `./deploy/deploy.sh`.
- **Emails do not arrive.** The call shows the reason under "Notification email". "Invalid login" means the Gmail app password in `deploy/.env` is wrong or 2-Step Verification is off on that Google account.
- **"Invalid password" on /admin.** The only admin password is `ADMIN_PASSWORD` in `deploy/.env`; the old one no longer works.
- **The set-up script says ElevenLabs rejected the assistant.** It prints the field ElevenLabs objected to. The request was checked against ElevenLabs' published API description, but the live service is the judge.

## What has and has not been tested

Tested on this computer: the server's end-to-end checks (`cd server && npm test`: signature checking, storing calls, the missed-call check, forms, emails, sign-in, every admin route, settings written into the assistant), the admin screens in a browser on desktop and phone widths, the set-up script against a stand-in for ElevenLabs (on an account with realtime mode and on one without, where it falls back to GPT-6 Luna), and every setting it sends against ElevenLabs' published API description. Realtime mode itself is documented in ElevenLabs' guides but not yet in that description, so the first real run is its first proper check.

Not tested, because it needs your accounts: a real call, the real ElevenLabs, Twilio and Gmail services, the server itself, and how the voice, the office background and the timing actually feel. Expect to adjust small things on the first real run.
