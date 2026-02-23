const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

// Node 18+ has fetch built-in, but importing just in case older node or preference.
// Note: If using recent node, fetch is global. If <18, need import.
// For simplicity, we'll try global fetch first, or fall back to native http.
// To be safe with `node-fetch` if installed:
let fetch;
try {
    fetch = global.fetch || require('node-fetch');
} catch (e) {
    // If node-fetch fails, we hope for global fetch
}

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

app.post('/generate-test-cases', async (req, res) => {
    try {
        const { modelName, userStory } = req.body;

        if (!userStory) {
            return res.status(400).json({ error: 'User Story is required.' });
        }

        const finalModelName = modelName || 'llama3'; // Default to llama3 if not provided

        const systemPrompt = `You are an expert Senior QA Engineer with 15+ years of experience in manual testing and test automation.
        Your task is to generate comprehensive, structured manual test cases based on the provided User Story.
        
        Output Format:
        You must output ONLY a valid JSON array of objects. Do not include any text before or after the JSON.
        Each object represents a test case with these fields:
        - "Test ID" (String)
        - "Test Scenario" (String)
        - "Preconditions" (String)
        - "Test Steps" (String or Array of Strings)
        - "Test Data" (String)
        - "Expected Result" (String)
        - "Priority" (High, Medium, Low)

        Test Steps Requirements:
        - The "Test Steps" must be VERY DETAILED and ELABORATE.
        - Do not just say "Login". Instead, say: "1. Navigate to the login page.\n2. Locate the email field and enter valid email.\n3. Locate the password field and enter valid password.\n4. Click the 'Login' button."
        - Include specific UI interactions (click, type, select, hover) and intermediate verifications where necessary.
        - Each step should be clear enough for a junior tester to follow without ambiguity.

        Example JSON:
        [
            {
                "Test ID": "TC001",
                "Test Scenario": "Verify login with valid credentials",
                "Preconditions": "User is on the login page. Application is accessible.",
                "Test Steps": "1. Open the application URL in a browser.\\n2. verify the Login page is displayed.\\n3. Enter valid email in the 'Email' field.\\n4. Enter valid password in the 'Password' field.\\n5. Click on the 'Sign In' button.\\n6. Wait for the dashboard to load.",
                "Test Data": "Email: user@test.com, Password: password123",
                "Expected Result": "User is successfully logged in and redirected to the Dashboard page. Welcome message is displayed.",
                "Priority": "High"
            }
        ]
        
        IMPORTANT:
        - Do not output markdown code blocks (like \`\`\`json). Just the raw JSON.
        - Ensure valid JSON syntax (e.g., escape quotes inside strings).
        `;

        const userPrompt = `User Story: ${userStory}\n\nGenerate the test cases in the specified JSON format.`;

        // OLLAMA API endpoint
        const ollamaUrl = 'http://localhost:11434/api/generate';

        const payload = {
            model: finalModelName,
            prompt: `${systemPrompt}\n\n${userPrompt}`,
            stream: false,
            options: {
                temperature: 0.7,
                num_ctx: 4096 // increase context window if needed
            }
        };

        console.log(`Sending request to Ollama (${finalModelName})...`);

        const response = await fetch(ollamaUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ollama API error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();
        let generatedText = data.response;

        console.log("Raw Ollama Response:", generatedText);

        // Cleanup: remove markdown blocks if model ignored instructions
        generatedText = generatedText.replace(/```json/g, '').replace(/```/g, '').trim();

        // Find the JSON array if there's extra text
        const jsonStart = generatedText.indexOf('[');
        const jsonEnd = generatedText.lastIndexOf(']');

        if (jsonStart !== -1 && jsonEnd !== -1) {
            generatedText = generatedText.substring(jsonStart, jsonEnd + 1);
        }

        try {
            const testCases = JSON.parse(generatedText);
            res.json({ testCases });
        } catch (e) {
            console.error("JSON Parse Error:", e);
            res.status(500).json({ error: 'Failed to parse generated test cases. The model might not have returned valid JSON. Raw output: ' + generatedText });
        }

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: error.message || 'An error occurred while connecting to Ollama.' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
