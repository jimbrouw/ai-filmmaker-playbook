async function test() {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=invalid_key`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: "System prompt" }]
      },
      contents: [{
        parts: [{ text: "User prompt" }]
      }],
      generationConfig: {
        maxOutputTokens: 1200,
      }
    })
  });
  console.log(response.status);
  console.log(await response.json());
}
test();
