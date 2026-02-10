require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const EMAIL = process.env.email;


function fibonacci(n) {
  let a = 0, b = 1;
  const result = [];
  for (let i = 0; i < n; i++) {
    result.push(a);
    [a, b] = [b, a + b];
  }
  return result;
}

function isPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function hcf(arr) {
  return arr.reduce((a, b) => gcd(a, b));
}

function lcm(arr) {
  return arr.reduce((a, b) => (a * b) / gcd(a, b));
}


app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body)[0];

    if (!key) {
      return res.status(400).json({
        is_success: false,
        official_email: EMAIL,
        error: "Invalid request body"
      });
    }

    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(body[key])) throw "Invalid Fibonacci input";
        data = fibonacci(body[key]);
        break;

      case "prime":
        if (!Array.isArray(body[key])) throw "Invalid Prime input";
        data = body[key].filter(isPrime);
        break;

      case "hcf":
        if (!Array.isArray(body[key])) throw "Invalid HCF input";
        data = hcf(body[key]);
        break;

      case "lcm":
        if (!Array.isArray(body[key])) throw "Invalid LCM input";
        data = lcm(body[key]);
        break;

      case "AI":
  try {
    const prompt = body[key];

    const geminiResponse = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      }
    );

    data = geminiResponse.data.candidates[0].content.parts[0].text.trim();

  } catch (err) {
    data = "Unable to generate response";
  }
  break;


      default:
        throw "Unsupported key";
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data
    });

  } catch (err) {
    res.status(500).json({
      is_success: false,
      official_email: EMAIL,
      error: err.toString()
    });
  }
});

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

// app.get("/test-ai", async (req, res) => {
//   try {
//     const response = await fetch(
//       `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
//       {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           contents: [{ parts: [{ text: "What is the capital of Maharashtra?" }] }]
//         })
//       }
//     );

//     const data = await response.json();
//     res.json(data);
//   } catch (e) {
//     res.status(500).json({ error: e.toString() });
//   }
// });


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
