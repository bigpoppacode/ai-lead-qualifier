const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

async function scoreLead(leadData) {
  const { company, name, email, role, budget, timeline, problem, hasAuthority, source } = leadData;

  const prompt = `You are a B2B lead qualification expert. Analyze this lead and provide a structured score.

Lead Information:
- Company: ${company}
- Contact: ${name} (${role})
- Email: ${email}
- Budget: ${budget}
- Timeline: ${timeline}
- Problem: ${problem}
- Decision Authority: ${hasAuthority ? 'Yes' : 'No'}
- Source: ${source}

Return ONLY a valid JSON object with:
{
  "overallScore": <number 1-100>,
  "budgetFit": <number 1-25>,
  "timelineUrgency": <number 1-25>,
  "problemMatch": <number 1-25>,
  "authorityScore": <number 1-25>,
  "status": "<Hot|Warm|Cold|Disqualified>",
  "reasoning": "<2-3 sentences explaining the score>"
}

Scoring Guidelines:
- Budget: $ = low budget (1-6), $$ = moderate (7-13), $$$ = good (14-19), $$$$ = excellent (20-25)
- Timeline: immediate = highest urgency (20-25), 1-3 months = high (14-19), 3-6 months = moderate (7-13), 6+ months = low (1-6)
- Problem Match: Score based on clarity and fit - vague or unclear = low, specific and actionable = high
- Authority: Decision-maker = high (20-25), Influencer/other = moderate (10-19), No authority = low (1-9)

Status thresholds:
- Hot: 80+
- Warm: 60-79
- Cold: 40-59
- Disqualified: <40

Be strict but fair. Score honestly based on the information provided.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    const content = response.content[0].text;

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }

    const scoreData = JSON.parse(jsonMatch[0]);

    // Validate the response structure
    const requiredFields = ['overallScore', 'budgetFit', 'timelineUrgency', 'problemMatch', 'authorityScore', 'status', 'reasoning'];
    for (const field of requiredFields) {
      if (scoreData[field] === undefined) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    return scoreData;
  } catch (error) {
    console.error('AI Scoring Error:', error);
    throw error;
  }
}

module.exports = { scoreLead };
