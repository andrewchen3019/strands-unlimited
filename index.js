
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config({ path: "./config/config.env"});


const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: "https://litellm.oit.duke.edu/v1" });

import express from 'express';
//import path from 'path';
import bodyParser from "body-parser";
const app = express()
app.use(express.static('public'));
app.use(bodyParser.json({limit: '10mb'}));
app.post('/llm', async (req, res) => {
  const { msg = "none", chatHistory ="none" } = req.body;
  console.log("msg...");
  console.log(msg);
  console.log(chatHistory);
  let messages;
  if(chatHistory == "none"){
    messages = [ { role: 'user', content: msg }]
  }else {
    messages = chatHistory
  }
  console.log("stuff: ")
  console.log(messages);
  // res.send('Hello World!')
  try {
  const response = await openai.chat.completions.create({
    model: "gpt-5-chat",
    temperature: 1.2,
    top_p: 0.9,
    frequency_penalty: 0.8,
    n: 1,
    messages
  });
  // const data = await response.json();
  res.json({ response });
} catch (err){
  console.error('error:', err);
}
})
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`)
})

