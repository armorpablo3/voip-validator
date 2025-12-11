import axios from "axios";

export async function POST(request) {
  const { numbers } = await request.json();
  const API_KEY = process.env.NUMVERIFY_API_KEY;
  const results = [];

  for (const num of numbers) {
    try {
      const res = await axios.get(
        `http://apilayer.net/api/validate?access_key=${API_KEY}&number=${num}&format=1`
      );
      const data = res.data;
      if (data.valid) {
        results.push({ number: num, type: data.line_type?.toUpperCase() || "UNKNOWN" });
      } else {
        results.push({ number: num, type: "INVALID" });
      }
    } catch (error) {
      results.push({ number: num, type: "ERROR" });
    }
  }

  return Response.json(results);
}
