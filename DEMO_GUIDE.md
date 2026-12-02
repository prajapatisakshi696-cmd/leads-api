# Video Demo Script: Real Estate Leads API

Keep this guide open while you record. Each **Screen** section tells you what to show. Each **Say** section gives you the words to speak. Fill in anything inside brackets with your real information. Show both required errors: the missing API key (`401`) and the bad budget (`400`). The duplicate phone example is an extra error.

## Before you record

1. Make sure the API is running. For a deployed API, use its live address, such as `https://your-app.example.com`. Replace this example with your real URL. If you only have `http://localhost:3000`, the API is running on your computer; call it a local demo, not a live API.
2. Open Postman and keep your test API key ready. Do not show `.env.local` or your Supabase service-role key.
3. Prepare a Canadian test phone number that the app accepts. You will use the same number for the duplicate example.
4. To show the next page of results, prepare at least two test leads with status `new` and source `website`. If you do not have two, you can still show the filter. The guide tells you what to say.
5. Keep the project open in VS Code. If you plan to show the database, open the `leads` and `lead_notes` tables in Supabase. Show test records only.

## 1. Introduction

**Screen:** Show the app home page. Keep your camera on.

**Say:**

> “Hi, my name is [your name]. I have been learning or working in [one true sentence about your studies or experience]. This project is for a real estate team in the Greater Toronto Area. The team gets leads from websites, Instagram, phone calls, and referrals. This API helps the team save leads in one place and follow up with them. First, I will show the app working. Then I will show the code and database.”

## 2. Set up Postman

**Screen:** Open Postman. Click “New” and choose “HTTP.” Choose the request method from the menu to the left of the URL box. Use this base address:

- Live API: `https://your-real-app-address.com`
- Local API: `http://localhost:3000`

Replace the example live address with your real deployed address. Add the API path after it. For example, a create request uses `https://your-real-app-address.com/api/leads`.

For requests that need a key, open the “Headers” tab and add:

- Key: `x-api-key`
- Value: your test API key

For requests with a body, open “Body,” choose “raw,” then choose “JSON.” After filling in the request, click “Send.” The response status and data appear below.

**Say:**

> “I am using Postman to send requests to my API. I have entered my API address and added the API key in the request header. I will show one successful request and a few requests that fail on purpose.”

## 3. Error example 1: Missing API key

**Screen:** Set method to `GET`. Enter `[BASE_URL]/api/leads` in the URL box, replacing `[BASE_URL]` with your live or local address. In “Headers,” make sure there is no `x-api-key` row. Click “Send.” Show `401`.

**Say:**

> “First, I am sending a request without an API key. The server blocks it and returns a `401` error. This means a valid API key is needed to access the leads.”

## 4. Create a test lead — successful request

**Screen:** Set method to `POST`. Enter `[BASE_URL]/api/leads`. Add the `x-api-key` header with your test key. Under “Body,” choose “raw” and “JSON.” Enter this test data. Replace the phone number with a Canadian test number accepted by your app.

```json
{
  "name": "Demo Lead",
  "phone": "416-555-1234",
  "email": "demo@example.com",
  "source": "website",
  "budget": 850000,
  "looking_for": "A detached home",
  "notes": "Created during the walkthrough"
}
```

Click “Send.” Show `201`, the `new` status, and the lead `id`. Copy the ID.

**Say:**

> “Now I am creating a test lead. I sent its name, phone number, email, source, budget, and a note to the API. The request worked, and the server returned `201`. The lead has a `new` status. I am copying its ID so I can open and update this lead.”

## 5. Error example 2: Bad input

**Screen:** Keep method as `POST` and URL as `[BASE_URL]/api/leads`. Keep the API key header. In the JSON body, use a different accepted test phone number so it is not a duplicate. Send this body:

```json
{
  "name": "Invalid Demo",
  "phone": "416-555-9876",
  "source": "website",
  "budget": -5
}
```

Click “Send.” Show `400`. If the sample number is not accepted by your app, use another valid test number that is different from the first lead's number.

**Say:**

> “This is my second planned error. I sent a negative budget, which is not allowed. The API checks the input and returns a `400` error. It does not save this lead.”

## 6. Show the duplicate lead error (extra example)

**Screen:** Keep method as `POST`, URL, and API key. Send the exact same JSON body from the successful create request, with the same phone number. Show `409`.

**Say:**

> “Now I am trying to create another lead with the same phone number. The API finds the duplicate and returns a `409` error. This helps stop the same phone number from being saved twice.”

## 7. Filter the lead list

**Screen:** Set method to `GET`. Use this URL: `[BASE_URL]/api/leads?status=new&source=website&limit=1`. Add the `x-api-key` header. Click “Send.” Show the `data` and `pagination` parts of the response.

**Say:**

> “Now I am showing leads with the `new` status and `website` source. I set the limit to one, so the page can show up to one lead. If more matching leads are available, `next_cursor` gives me a value for the next page. If it is null, there are no more matching leads.”

**If `next_cursor` has a value:** Copy it. Add `&cursor=` and paste the value at the end of the URL. Send the request again.

**If `next_cursor` is null:** Show the response and continue. There is no need to send another request.

## 8. Open one lead

**Screen:** Set method to `GET`. Enter `[BASE_URL]/api/leads/[LEAD_ID]`, replacing `[LEAD_ID]` with the ID you copied. Add the `x-api-key` header. Click “Send.” Show the lead details and `notes`.

**Say:**

> “I am using the ID from the create request to open this lead. The response shows the lead’s details and its notes.”

## 9. Update the lead

**Screen:** Set method to `PATCH`. Enter `[BASE_URL]/api/leads/[LEAD_ID]`, replacing `[LEAD_ID]` with the ID you copied. Add the `x-api-key` header. Under “Body,” choose “raw” and “JSON.” Enter:

```json
{
  "status": "contacted",
  "note": "Followed up during the demo"
}
```

Click “Send.”

**Say:**

> “Now I am changing the lead’s status from `new` to `contacted`. I am also adding a follow-up note. The response shows the new status and the note. This helps the team keep track of its follow-up.”
## 10. Show the code

**Screen:** In VS Code, open these files one at a time:

1. `src/app/api/leads/route.ts`
2. `src/app/api/leads/[id]/route.ts`
3. `src/lib/validation.ts` and `src/lib/status.ts`
4. `src/lib/leads-service.ts`
5. `supabase/migrations/001_create_leads.sql`

**Say:**

> “These files handle the API requests. The first route creates leads and shows the lead list. The second route opens and updates one lead.”
>
> “The validation file checks that the request has the right details. The status file checks that the lead moves through allowed status changes.”
>
> “The lead service reads and saves data in the database. The database migration creates two tables: `leads` and `lead_notes`. One lead can have many notes. Each phone number can only be saved once.”

## 11. Show the database (optional)

**Screen:** In Supabase, show the `leads` table, then the `lead_notes` table. Show your test lead and its note. Do not show keys or real customer records.

**Say:**

> “This is the Supabase database. Lead details are saved in the `leads` table. Notes are saved in the `lead_notes` table. These are test records for this demo.”

## 12. Talk about AI tools

**Screen:** Show the code or your notes.

**Say:**

> “I used [the AI tool you really used] to help with [the task it helped you with]. I checked one suggestion by [how you checked it]. Then I [what you changed or confirmed].”

Only talk about what you really did. If you did not use an AI tool, say:

> “I did not use an AI tool for this project. I worked through the code and API myself.”

## 13. Finish the demo

**Screen:** Return to the app home page or leave the code on screen.

**Say:**

> “Next, I would like to add request limits, separate API keys for different clients, and a record of status changes. These updates could make the project better. Thank you for watching.”

## Final check

- Make sure the correct app page is open.
- Keep your API key ready. Do not show `.env.local` or the service-role key.
- Keep your test phone number ready for the duplicate example.
- Copy the lead ID after creating the lead.
- Show test data only.
- Fill in the bracketed personal details before recording.
