# WorkFlow – Employee Task Management

## Description
WorkFlow is a simple web application for managing employee tasks. A manager can add employees, assign tasks to them, set deadlines and priorities, monitor progress, and generate reports. It is built with plain HTML, CSS and JavaScript and runs entirely in the browser. Data is stored using the browser's `localStorage`, so no server or database is needed.

## Features
- **Dashboard** – total, to-do, in-progress, completed and overdue task counts, an overall progress bar, and the next upcoming deadlines
- **Task management** – add, edit and delete tasks with title, description, assignee, priority (Low / Medium / High) and deadline
- **Progress tracking** – update each task's status (To Do, In Progress, Completed) directly from the table
- **Deadline alerts** – overdue tasks are highlighted in red
- **Search and filter** – find tasks by keyword, status or employee
- **Employee management** – add and remove employees and see how many tasks each has
- **Reports** – per-employee summary with completion percentage, CSV export of all tasks, and a print-friendly report view
- **Persistent data** – everything is saved automatically in the browser
- **Responsive design** – works on desktop and mobile screens

## Technologies Used
- HTML5
- CSS3 (Flexbox and Grid)
- JavaScript (ES6, DOM manipulation, `localStorage`)

## Project Structure
```
├── index.html   # Page structure
├── style.css    # Styling
├── script.js    # Application logic
└── README.md    # Project documentation
```

## How to Run
1. Clone or download this repository:
   ```
   git clone <your-repository-link>
   ```
2. Open the project folder.
3. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox).

No installation or build step is required.

Optional: use the **Live Server** extension in VS Code for automatic reloading while editing.

## How to Use
1. Go to **Employees** and add the team members.
2. Go to **Tasks**, fill in the form and click **Add Task** to assign work with a deadline.
3. Change a task's status from the dropdown in the task list as work progresses.
4. Check the **Dashboard** for an overview and the **Reports** page to download a CSV or print the summary.
5. Use **Reset demo data** in the sidebar to restore the sample data.

## Author
- Name: Suraj devkota
- Course: Software engineering
