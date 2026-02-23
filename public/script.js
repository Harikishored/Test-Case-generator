document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generateBtn');
    const modelNameInput = document.getElementById('modelName'); // Changed from apiKey
    const userStoryInput = document.getElementById('userStory');
    const outputSection = document.getElementById('outputSection');
    const testCaseTable = document.getElementById('testCaseTable').querySelector('tbody');
    const errorMessage = document.getElementById('errorMessage');
    const btnText = generateBtn.querySelector('.btn-text');
    const loader = generateBtn.querySelector('.loader');

    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    let currentTestCases = [];

    generateBtn.addEventListener('click', async () => {
        const modelName = modelNameInput.value.trim();
        const userStory = userStoryInput.value.trim();

        // 1. Validation
        if (!userStory) {
            showError('Please enter a User Story.');
            return;
        }

        // 2. Clear previous error and output
        hideError();
        outputSection.classList.add('hidden');
        testCaseTable.innerHTML = '';
        currentTestCases = [];

        // 3. Show loading state
        setLoading(true);

        try {
            // 4. API Call
            const response = await fetch('/generate-test-cases', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ modelName, userStory }) // Sending modelName instead of apiKey
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate test cases.');
            }

            // 5. Render Output
            if (data.testCases && Array.isArray(data.testCases)) {
                currentTestCases = data.testCases;
                renderTable(data.testCases);
                outputSection.classList.remove('hidden');
            } else {
                throw new Error('Invalid response format from AI.');
            }

        } catch (error) {
            showError(error.message);
        } finally {
            setLoading(false);
        }
    });

    function renderTable(testCases) {
        testCases.forEach(tc => {
            const row = document.createElement('tr');

            // Handle potentially different casing from AI or small variations, though we instructed it well.
            // Using || specific string to be safe.
            const id = tc['Test ID'] || tc['TestID'] || tc['id'] || '-';
            const scenario = tc['Test Scenario'] || tc['Scenario'] || tc['Description'] || '-';
            const preconditions = tc['Preconditions'] || tc['Pre-conditions'] || '-';
            const steps = tc['Test Steps'] || tc['Steps'] || '-';
            const testData = tc['Test Data'] || tc['Data'] || '-';
            const expected = tc['Expected Result'] || tc['Expected'] || '-';
            const priority = tc['Priority'] || '-';

            // Format steps if it's an array (sometimes AI returns array)
            const formattedSteps = Array.isArray(steps) ? steps.join('\n') : steps;

            row.innerHTML = `
                <td>${escapeHtml(id)}</td>
                <td>${escapeHtml(scenario)}</td>
                <td>${escapeHtml(preconditions)}</td>
                <td>${escapeHtml(formattedSteps)}</td>
                <td>${escapeHtml(testData)}</td>
                <td>${escapeHtml(expected)}</td>
                <td><span class="badge ${priority.toLowerCase()}">${escapeHtml(priority)}</span></td>
            `;
            testCaseTable.appendChild(row);
        });
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.textContent = '';
        errorMessage.classList.add('hidden');
    }

    function setLoading(isLoading) {
        generateBtn.disabled = isLoading;
        if (isLoading) {
            btnText.textContent = 'Generating locally...';
            loader.classList.remove('hidden');
        } else {
            btnText.textContent = 'Generate Test Cases';
            loader.classList.add('hidden');
        }
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text.toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // --- Bonus Features ---

    copyBtn.addEventListener('click', () => {
        if (currentTestCases.length === 0) return;
        const json = JSON.stringify(currentTestCases, null, 2);
        navigator.clipboard.writeText(json).then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => copyBtn.textContent = originalText, 2000);
        });
    });

    downloadBtn.addEventListener('click', () => {
        if (currentTestCases.length === 0) return;

        const headers = ["Test ID", "Test Scenario", "Preconditions", "Test Steps", "Test Data", "Expected Result", "Priority"];
        const csvRows = [];

        // Add Header
        csvRows.push(headers.join(','));

        // Add Data
        currentTestCases.forEach(tc => {
            const values = headers.map(header => {
                let val = tc[header] || '';
                // Escape quotes and wrap in quotes for CSV
                val = val.toString().replace(/"/g, '""');
                return `"${val}"`;
            });
            csvRows.push(values.join(','));
        });

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'test_cases.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
});
