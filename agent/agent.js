const OpenAI = require("openai");
const Transaction = require("../models/transactionSchema");

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

async function addTransaction({ amount, type, category, title }, userId) {
  const tx = await Transaction.create({
    amount,
    type,
    category: category || "general",
    title,
    userId,
  });

  return tx;
}

async function getSummary(userId) {
  const transactions = await Transaction.find({ userId });

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
  };
}

const tools = [
  {
    type: "function",
    function: {
      name: "addTransaction",
      description: "Add income or expense transaction",
      parameters: {
        type: "object",
        properties: {
          amount: { type: "number" },
          type: { type: "string", enum: ["income", "expense"] },
          category: { type: "string" },
          title: { type: "string" },
        },
        required: ["amount", "type"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getSummary",
      description: "Get total income, expense and balance",
      parameters: {
        type: "object",
        properties: {},
      },
    },
  },
];

// ===============================
// 🧠 AGENT CORE (REAL LOOP)
// ===============================
async function runAgent(userInput, userId) {
  let messages = [
    {
      role: "system",
      content: `
You are a smart personal finance AI agent.

Rules:
- Decide whether to call a tool or respond normally
- Use tools when user talks about money, expenses, income, or summary
- Extract amount, type, category from user message
- Be intelligent, not robotic
      `,
    },
    {
      role: "user",
      content: userInput,
    },
  ];

  for (let i = 0; i < 3; i++) {
    // max 3 loops

    const response = await openai.chat.completions.create({
      model: "openrouter/free",
      messages,
      tools,
      tool_choice: "auto",
    });

    const message = response.choices[0].message;
    messages.push(message);

    // ===============================
    // 🧰 TOOL CALL DETECTED
    // ===============================
    if (message.tool_calls) {
      for (const toolCall of message.tool_calls) {
        const toolName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);

        let result;

        if (toolName === "addTransaction") {
          result = await addTransaction(args, userId);
        }

        if (toolName === "getSummary") {
          result = await getSummary(userId);
        }

        // send result back to LLM
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }

      continue;
    }

    // ===============================
    // ✅ FINAL RESPONSE
    // ===============================
    return message.content;
  }

  return "Something went wrong";
}

module.exports = { runAgent };
