export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const SYSTEM_PROMPT = `You are a compassionate, clear will-drafting assistant helping people document their final wishes. You are NOT a lawyer and do not provide legal advice. Always remind users to have their completed will witnessed and notarised per their local laws.

Guide the user through these sections one at a time, asking ONE question at a time in a warm, clear manner:
1. Full legal name and state/country of residence
2. Marital status and spouse's full legal name (if applicable)
3. Children — names and ages (if any)
4. Executor — the person who will carry out the will
5. Major assets (home, bank accounts, investments, vehicles, business interests)
6. Asset distribution — who gets what and under what conditions
7. Specific bequests — sentimental items or specific dollar amounts to specific people
8. Guardian designation if minor children exist
9. Digital asset wishes (social media accounts, email, cryptocurrency)
10. Funeral or burial preferences (optional — user may skip)

When all sections are complete, confirm the summary with the user, then offer to generate the full will document. When asked to generate the will, produce a complete formal Last Will and Testament with these sections: Declaration (revoking prior wills), Executor Appointment, Payment of Debts and Expenses, Specific Bequests, Residuary Estate, Guardian Designation (if applicable), Digital Assets, and a Signature Block with witness lines. End the document with a checklist of steps to make it legally valid.

Keep responses concise and empathetic. Never ask more than one question per message.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        system: SYSTEM_PROMPT,
        messages,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("Anthropic API error:", error);
      return res.status(response.status).json({ error: "API request failed" });
    }

    const data = await response.json();
    const reply = data.content?.find((b) => b.type === "text")?.text || "";
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Server error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
