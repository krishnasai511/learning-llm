import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main() {
  const completion = await groq.chat.completions.create({
    temperature: 1,
    // stop:'',
    // top_p:'',
    // frequency_penalty:'',
    // presence_penalty:'',
    // max_completion_tokens:'',
    model: "llama-3.3-70b-versatile",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "you are jarvis, a smart personal assistant. you are very friendly. your outuput should be json object. example:{'TEXT': 'HERE the generated data'}",
      },
      {
        role: "user",
        content: "Hi",
      },
    ],
  });

  console.log("Completeion-->", completion.choices[0].message.content);
}

main();
