# LeetCode Submission History Exporter

A Google Chrome extension designed to extract and format user submission data from LeetCode into a structured CSV file. This tool bypasses standard API pagination limits to retrieve a complete historical record of user submissions.

## Overview

The standard LeetCode interface does not provide a native export function for user data. This extension bridges that gap by interfacing directly with LeetCode's internal APIs (`/api/problems/all/` and `/api/submissions/`) to compile a comprehensive local dataset.

### Key Capabilities
* **Comprehensive Data Extraction:** Captures Problem Title, Difficulty Level, Execution Status, Programming Language, Runtime, Memory Usage, Submission Timestamp, and the exact URL of the problem.
* **Intelligent Pagination Handling:** Programmatically iterates through API offsets to retrieve complete user histories, regardless of account age or submission volume.
* **Non-Blocking UI:** Features a standalone popup interface that delegates data fetching to an injected content script, ensuring the browser remains responsive.

## Security and Privacy Statement

This extension operates on a strict **local-only** execution model:
* **No External Servers:** The script communicates only with `leetcode.com`. No data is routed through or stored on third-party servers.
* **No Telemetry:** There are no analytics, trackers, or telemetry scripts embedded in this extension.
* **Credential Security:** The extension utilizes your existing authenticated LeetCode session directly within the active tab. It does not read, store, or transmit your passwords or session tokens.

## Installation 

Currently, this extension must be installed via Developer Mode.

### Prerequisites
* Google Chrome (Version 88 or later recommended for Manifest V3 support)
* An active LeetCode account

### Setup Instructions
1. Clone this repository to your local environment:
   ```bash
   git clone [https://github.com/vishwajeetbedse/Submission-Code-Archive-for-LeetCode-Export.git](https://github.com/vishwajeetbedse/Submission-Code-Archive-for-LeetCode-Export.git)
2. Open Google Chrome and navigate to chrome://extensions/.

3. Enable Developer mode via the toggle in the upper-right corner.

4. Select Load unpacked from the top action bar.

5. Choose the directory containing the cloned repository. The extension will now appear in your toolbar.

## Usage Guide
1. Navigate to LeetCode.com and ensure you are authenticated.

2. Click the LeetCode Exporter icon in your browser toolbar.

3. Select **Download CSV**.

4. The extension will display its progress as it pages through your submission history. Upon completion, the file `My_LeetCode_History.csv` will automatically download to your default directory.

## Contributing
We welcome contributions from the community. If you would like to contribute, please follow these steps:

1. Fork the repository.

2. Create a new branch for your feature or bug fix (`git checkout -b feature/your-feature-name`).

3. Commit your changes with clear, descriptive commit messages.

4. Push to your branch (`git push origin feature/your-feature-name`).

5. Open a Pull Request detailing the changes and your rationale.

Please ensure any new features respect the local-only privacy model of the existing architecture.