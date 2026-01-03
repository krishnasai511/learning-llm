import Groq from "groq-sdk";
import { tavily } from "@tavily/core";

const tav = tavily({ apiKey: process.env.TAVILY_API_KEY });
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main() {
  const messages = [
    //   {
    //     role: "system",
    //     content: "You are a smart personal assistant.You are very friendly.",
    //   },
    //   //   {
    //   //     role: "user",
    //   //     content: "When was iphone16 launched?",
    //   //   },
    //   {
    //     role: "user",
    //     content: "What is the current weather in dallas?",
    //   },
    {
      role: "system",
      content:
        "You are a smart personal assistant.You are very friendly. you have access to following tools 1.websearch({query: {query:string}} //search latest information and real time data from internet.",
    },
    {
      role: "user",
      content: "What was iphone16 launched?",
    },
  ];

  while (true) {
    const completion = await groq.chat.completions.create({
      temperature: 0,
      model: "llama-3.3-70b-versatile",
      messages: messages,
      tools: [
        {
          type: "function",
          function: {
            name: "websearch",
            description:
              "This is used to search the web and get real time data from internet.",
            parameters: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description:
                    "this is query from user that needs to be searched over web.",
                },
              },
              required: ["query"],
            },
          },
        },
      ],
      tool_choice: "auto",
    });

    messages.push(completion.choices[0].message);

    const tool_calls = completion.choices[0].message.tool_calls;

    if (!tool_calls) {
      console.log(
        "reply-->",
        JSON.stringify(completion.choices[0].message, null, 2)
      );
      break;
    }

    if (tool_calls) {
      for (const tool of tool_calls) {
        let funcName = tool.function.name;
        let funcParams = tool.function.arguments;

        if (funcName == "websearch") {
          console.log("in here--->");
          const tool_result = await websearch(JSON.parse(funcParams));

          messages.push({
            tool_call_id: tool.id,
            role: "tool",
            name: funcName,
            content: tool_result,
          });
        }
      }
    }
  }
}

main();

async function websearch({ query }) {
  // tavily api call

  console.log("calling web.....");

  const resp = await tav.search(query);
  console.log("response---->", resp);

  const data = resp.results[0].content;

  return data || "websearch couldn't return any proper information";
}
