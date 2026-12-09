# 🔥 Forest Fire Risk Classifier
 
A single-file web app that classifies forest fire risk as **HIGH**, **MODERATE**, **LOW** or **INVALID INPUT** from three readings: temperature, humidity and wind speed. It also lets you log readings, spot trends and plan "what would it take" scenarios.
 
Built by **Team Catalyst Crew**.
 
No build step, no dependencies, no server. Open `index.html` in a browser and it works.
 
## Features
 
**Classifier**
- Live classification as you type, with a step-by-step trace of which rule fired
- Preset example buttons (normal, moderate, invalid input)
- Scenario planner showing how far the current reading is from the next risk level
 
**Reading log**
- Log readings with date and zone (North Ridge, River Valley, Dry Hills)
- Search, filter by level or zone, sort, bookmark (★) and paginate
- Undo (button or `Ctrl+Z`)
- Export and import CSV, backup and restore JSON, restore previous version
- Print/PDF view and PNG snapshot
 
**Insights**
- Latest alert level, 35-day calendar heatmap, temperature trend chart
- Monthly HIGH-day goal with projected month-end total
- Auto-generated insights, badges, calm-day streak
- Browser reminder to log the day's weather
 
**Extras**
- Built-in C terminal mode and in-page test suite (11 cases)
- Dark mode, responsive layout, keyboard shortcuts, reduced-motion support
 
## Classification Rules
 
Rules are checked top to bottom, and the first match wins.
 
| Order | Result | Condition |
|-------|--------|-----------|
| 1 | INVALID INPUT | humidity < 0 or > 100, **or** wind < 0 or > 200 |
| 2 | HIGH | temperature ≥ 35 **and** humidity ≤ 30 **and** wind ≥ 20 |
| 3 | MODERATE | temperature ≥ 30 **and** humidity ≤ 40 |
| 4 | LOW | everything else |
 
Invalid input is checked first, so a bad reading on a hot day is reported as invalid, never HIGH.
 
### Examples
 
| Temp | Humidity | Wind | Result |
|------|----------|------|--------|
| 36 | 25 | 25 | HIGH |
| 35 | 30 | 20 | HIGH (exact boundary) |
| 32 | 40 | 5 | MODERATE |
| 34.9 | 30 | 20 | MODERATE (just under 35) |
| 25 | 60 | 10 | LOW |
| 30 | 101 | 10 | INVALID INPUT |
| 40 | 120 | 30 | INVALID INPUT |
 
## Getting Started
 
```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```
 
Then open `index.html` in any modern browser. Optionally serve it locally:
 
```bash
python -m http.server 8000
# visit http://localhost:8000
```
 
## C Reference Implementation
 
The same logic in C, also available from the app's **Learn → C code** tab:
 
```c
#include <stdio.h>
 
int main() {
    float temperature, humidity, wind_speed;
 
    scanf("%f %f %f", &temperature, &humidity, &wind_speed);
 
    if (humidity < 0 || humidity > 100 || wind_speed < 0 || wind_speed > 200) {
        printf("INVALID INPUT");
    }
    else if (temperature >= 35 && humidity <= 30 && wind_speed >= 20) {
        printf("HIGH");
    }
    else if (temperature >= 30 && humidity <= 40) {
        printf("MODERATE");
    }
    else {
        printf("LOW");
    }
 
    return 0;
}
```
 
Compile and run:
 
```bash
gcc fire_risk.c -o fire_risk
echo "36 25 25" | ./fire_risk    # HIGH
```
 
## Keyboard Shortcuts
 
| Key | Action |
|-----|--------|
| `/` | Focus the log search box |
| `d` | Toggle dark mode |
| `Ctrl+Z` / `Cmd+Z` | Undo last change |
| `?` | Show shortcut hint |
 
## Data and Privacy
 
- All data (log, goal, theme, username) is stored in your browser's `localStorage`. Nothing is sent to a server.
- The **Log in / Sign up** dialog is a demo that only stores a display name locally. It does not authenticate anyone, and the password is never saved or checked beyond a 6-character minimum. Do not treat it as real security.
- Clearing site data erases the log, so use **Backup** to keep a copy.
- Reminders only fire while the tab stays open.
 
## Project Structure
 
```
.
├── index.html   # HTML, CSS and JavaScript in one file
└── README.md
```
 
## Tech Stack
 
Plain HTML, CSS and vanilla JavaScript. No frameworks, libraries or build tools.
 
## Limitations
 
- Thresholds are simplified teaching rules, not an official fire danger index. Do not use this for real wildfire safety decisions.
- Data lives in one browser on one device, with no sync.
 
## License
 
Add a license of your choice (for example MIT) as a `LICENSE` file.
 
