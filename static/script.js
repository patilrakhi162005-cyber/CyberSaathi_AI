
async function analyzeMessage() {

    const messageInput = document.getElementById("message");
    const chat = document.getElementById("chat");
    const loading = document.getElementById("loading");
    const button = document.getElementById("analyzeBtn");
    const language = document.getElementById("language").value;

    const message = messageInput.value.trim();

    if (!message) {
        alert("Please enter a suspicious message.");
        return;
    }

    chat.innerHTML += `
        <div class="user-message">
            <b>You:</b> ${escapeHTML(message)}
        </div>
    `;

    loading.innerText = "Analysing your message... Please wait.";

    button.disabled = true;

    try {

        const response = await fetch("/analyze", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message,
                language: language
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        const riskClass = data.risk_level.toLowerCase();

        const warnings = (data.warning_signs || [])
            .map(item => `<li>${escapeHTML(item)}</li>`)
            .join("");

        const tips = (data.safety_tips || [])
            .map(item => `<li>${escapeHTML(item)}</li>`)
            .join("");

        chat.innerHTML += `
            <div class="result">

                <h3>🛡️ CyberSaathi Analysis</h3>

                <h2 class="${riskClass}">
                    ${escapeHTML(data.risk_level)} Risk
                </h2>

                <p>
                    <b>Risk Score:</b>
                    ${Number(data.risk_score)}/100
                </p>

                <p>
                    <b>Category:</b>
                    ${escapeHTML(data.category)}
                </p>

                <h4>What does this mean?</h4>
                <p>${escapeHTML(data.summary)}</p>

                <h4>Warning Signs</h4>
                <ul>${warnings}</ul>

                <h4>What should you do?</h4>
                <ul>${tips}</ul>

                <p>
                    <small>
                    AI assessment only. No message is guaranteed
                    safe based on this result.
                    </small>
                </p>

            </div>
        `;

        messageInput.value = "";

        chat.scrollTop = chat.scrollHeight;

    } catch (error) {

        chat.innerHTML += `
            <div class="result">
                <b>⚠️ Error:</b> ${escapeHTML(error.message)}
            </div>
        `;

    } finally {

        loading.innerText = "";
        button.disabled = false;

    }
}

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

}
