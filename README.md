# General WhatsApp FAQ bot demo

A beginner-friendly, rule-based n8n Code node prototype. The same workflow logic can be adapted to a gym, clinic, shop, salon, repair service, or another small business by changing the FAQ values.

## Visuals

The workflow image is a screenshot of the n8n demo. The sample conversation below is illustrative mock artwork, not a screenshot of a real customer chat.

![WhatsApp FAQ bot workflow from n8n](workflow-overview.png)

![Illustrative Arabic WhatsApp conversation](sample-chat.svg)

## What it does

- Recognizes Arabic and English greetings, location, opening hours, services, prices, booking, and human-help requests.
- Uses only facts entered in the `BUSINESS` settings at the top of `n8n-code-node.js`.
- Does not invent missing prices, addresses, or hours; it asks for a staff member when the answer is not configured.
- Produces `senderPhone`, `reply`, `intent`, and `needsHuman` fields for the next workflow steps.

## Try the logic in n8n first

1. Open the local n8n workflow editor.
2. Add a **Code** node. Set **Mode** to **Run Once for All Items** and language to **JavaScript**.
3. Copy `n8n-code-node.js` into the node editor and save.
4. Before wiring WhatsApp, provide mock input to test it. Example item:

   ```json
   { "text": "مواعيد العمل ايه؟", "from": "test-number" }
   ```

5. Check that the output has the right `intent` and `reply`. Try a greeting, a known answer, a missing answer, and an unrelated question.
6. Edit the `BUSINESS` values with confirmed facts. Leave unknown facts blank so the bot hands them to a person.

## Workflow shape for the live connector

`WhatsApp Trigger (Messages) → Code (FAQ and routing) → IF (needsHuman) → WhatsApp Send Message / staff handoff`

The n8n WhatsApp Trigger and WhatsApp Business Cloud nodes require Meta credentials. A real WhatsApp webhook also needs a publicly reachable HTTPS URL; a local-only n8n address such as `localhost:5678` cannot receive Meta callbacks from the internet. Use Meta's test setup before connecting a real business number. Do not share access tokens, app secrets, or customer messages in screenshots or public repositories.

## Scope and cost

This is a rule-based FAQ demo, not an AI model. It has been connected and tested with a Meta test number. Public production use needs a real WhatsApp Business phone number and a stable, publicly reachable HTTPS host for n8n. Meta's current business messaging rates vary by message category and recipient country. Check Meta's live pricing before enabling messages for real customers.

