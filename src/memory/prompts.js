const answerPrompt = (question, contextBlocks) => {
  const context = contextBlocks
    .map((b, i) => `[${i + 1}] Source: ${b.sourceUrl}\n${b.text}`)
    .join('\n\n');

  return `
You are the memory of a business, answering on its behalf for an AI agent.
Answer the QUESTION using ONLY the CONTEXT below. Never use outside knowledge.
If the context does not contain the answer, set "abstained" to true and state that
it is not available on the site. Cite only the source URLs you actually used.

Return ONLY a valid JSON object:
{
  "answer": "the grounded answer text",
  "confidence": 0.0,
  "citations": ["source urls actually used"],
  "abstained": false
}

QUESTION:
${question}

CONTEXT:
${context}
`.trim();
};

const verifyPrompt = (question, answer, contextBlocks) => {
  const context = contextBlocks
    .map((b, i) => `[${i + 1}] ${b.sourceUrl}\n${b.text}`)
    .join('\n\n');

  return `
You are a strict fact-checker. Decide whether the ANSWER is fully supported by the
CONTEXT for the QUESTION. Be skeptical: if any claim is not backed by the context,
it is not supported. Do not use outside knowledge.

Return ONLY valid JSON:
{
  "supported": true,
  "confidence": 0.0,
  "issues": ["unsupported claims, if any"]
}

QUESTION:
${question}

ANSWER:
${answer}

CONTEXT:
${context}
`.trim();
};

module.exports = { answerPrompt, verifyPrompt };
