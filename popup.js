document.addEventListener("DOMContentLoaded", () => {
    const downloadBtn = document.getElementById("download-btn");
    const statusContainer = document.getElementById("status-container");
    const statusText = document.getElementById("status");
    const progressText = document.getElementById("progress-text");

    // Listen for live updates from the injected script
    chrome.runtime.onMessage.addListener((message) => {
        if (message.action === "progress") {
            progressText.innerText = `Fetched ${message.count} submissions so far...`;
        } else if (message.action === "done") {
            statusText.innerText = "Download triggered!";
            progressText.innerText = `Finished! Processed ${message.count} total submissions.`;
            statusText.style.color = "#2cbb5d"; // LeetCode Green
            downloadBtn.disabled = false;
        } else if (message.action === "error") {
            statusText.innerText = "Error occurred.";
            progressText.innerText = message.error;
            statusText.style.color = "#ef4743"; // LeetCode Red
            downloadBtn.disabled = false;
        }
    });

    downloadBtn.addEventListener("click", () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const activeTab = tabs[0];

            statusContainer.style.display = "block";

            if (!activeTab.url.includes("leetcode.com")) {
                statusText.innerText = "Error!";
                progressText.innerText = "You must be on LeetCode.com!";
                statusText.style.color = "#ef4743";
                return;
            }

            statusText.innerText = "Fetching your data...";
            progressText.innerText = "Starting up...";
            statusText.style.color = "#eff1f6";
            downloadBtn.disabled = true;

            chrome.scripting.executeScript({
                target: { tabId: activeTab.id },
                func: fetchLeetCodeData
            }, (results) => {
                if (chrome.runtime.lastError) {
                    statusText.innerText = "Injection Error.";
                    progressText.innerText = "Please refresh LeetCode and try again.";
                    statusText.style.color = "#ef4743";
                    downloadBtn.disabled = false;
                }
            });
        });
    });
});

// --- THE INJECTED SCRIPT ---
async function fetchLeetCodeData() {
    try {
        // Step 1: Build the difficulty map using the problems API
        let difficultyMap = {};
        try {
            const probResponse = await fetch('https://leetcode.com/api/problems/all/');
            const probData = await probResponse.json();
            
            const levelMap = { 1: "Easy", 2: "Medium", 3: "Hard" };
            probData.stat_status_pairs.forEach(problem => {
                const title = problem.stat.question__title;
                const level = problem.difficulty.level;
                difficultyMap[title] = levelMap[level] || "Unknown";
            });
        } catch (e) {
            console.error("Failed to fetch difficulty mapping", e);
        }

        // Step 2: Fetch history using the older REST API to bypass the 200 GraphQL limit
        let offset = 0;
        const limit = 20; // REST API usually prefers limits of 20
        let hasNext = true;
        let totalFetched = 0;
        let csvData = "Problem Title,Difficulty,Status,Language,Runtime,Memory,Date Submitted,URL\n";

        while (hasNext) {
            let response = await fetch(`https://leetcode.com/api/submissions/?offset=${offset}&limit=${limit}`);
            
            if (!response.ok) {
                throw new Error(`API returned status ${response.status}`);
            }
            
            let data = await response.json();
            
            if (data.submissions_dump && data.submissions_dump.length > 0) {
                data.submissions_dump.forEach(sub => {
                    let date = new Date(sub.timestamp * 1000).toLocaleString();
                    let difficulty = difficultyMap[sub.title] || "Unknown";
                    let url = `https://leetcode.com${sub.url}`;
                    
                    csvData += `"${sub.title}","${difficulty}","${sub.status_display}","${sub.lang}","${sub.runtime}","${sub.memory}","${date}","${url}"\n`;
                });
                
                totalFetched += data.submissions_dump.length;
                
                // Ping the popup to update the UI
                chrome.runtime.sendMessage({ action: "progress", count: totalFetched }).catch(() => {});

                if (data.has_next) {
                    offset += limit;
                    // Wait 1 second between requests to avoid rate limiting
                    await new Promise(r => setTimeout(r, 1000)); 
                } else {
                    hasNext = false; // Reached the true end of the history
                }
            } else {
                hasNext = false;
            }
        }

        // Step 3: Trigger the download directly from the DOM so it works even if popup closes
        const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
        const blobUrl = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = 'My_LeetCode_History.csv';
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);

        chrome.runtime.sendMessage({ action: "done", count: totalFetched }).catch(() => {});

    } catch (error) {
        console.error("Fetch error:", error);
        chrome.runtime.sendMessage({ action: "error", error: error.message }).catch(() => {});
    }
}