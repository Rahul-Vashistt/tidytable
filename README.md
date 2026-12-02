# TidyTable

A CSV analysis workbench built with React, TypeScript, FastAPI, and Pandas.

**Status:** MVP — currently under development.

TidyTable helps users inspect CSV datasets and identify common data-quality issues before working with the data further. It provides an initial overview of an uploaded dataset, including its structure, missing values, and duplicate rows.

## Features

- **CSV Upload:** Upload CSV files through the application for backend processing.
- **Dataset Overview:** View the total number of rows and available column names.
- **Data Preview:** Inspect the first five rows of an uploaded dataset.
- **Missing Value Detection:** Identify missing values in individual columns, with counts and percentages.
- **Duplicate Row Detection:** Identify duplicate rows and calculate their count and percentage.
- **Input Validation:** Handle unsupported file formats, empty datasets, and CSV parsing errors.
- **API Integration:** Process uploaded datasets through a FastAPI backend using Pandas.

## Tech Stack

**Frontend**
- React
- TypeScript
- Vite

**Backend**
- Python
- FastAPI
- Pandas

## Project Structure

```text
tidytable/
├── data/
│   ├── students.csv
│   └── employee_records.csv
├── frontend/
│   └── ...
├── tests/
│   └── ...
├── utils/
│   └── ...
├── main.py
├── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Rahul-Vashistt/tidytable.git
cd tidytable
```

### 2. Set up the backend

Create and activate a virtual environment:

```bash
python -m venv .venv
```

On Linux/macOS:

```bash
source .venv/bin/activate
```

On Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI development server:

```bash
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Set up the frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed by Vite in your terminal.

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload` | Upload and analyse a CSV file |

The upload endpoint returns:
- Original filename
- Total row count
- Column names
- First five rows as a preview
- Missing-value statistics for each column
- Duplicate-row statistics

## Planned Improvements

TidyTable is currently an MVP, with several planned enhancements:

- **Advanced Data Profiling:** Automatic type detection, unique-value analysis, statistical summaries, empty-column detection, and IQR-based outlier identification.
- **Expanded Cleaning Operations:** Configurable missing-value handling, row and column removal, whitespace normalization, and additional data-cleaning transformations.
- **Cleaning History:** Undo and revert functionality, preserving the original dataset and allowing users to review previous transformations.
- **Data Visualization:** Interactive data-quality reports, column-level insights, distribution charts, and before-and-after comparisons.
- **Dataset Management:** Improved dataset isolation, lifecycle management, and memory-efficient processing for larger CSV files.
- **Backend Hardening:** Configurable CORS, upload-size restrictions, stronger CSV validation, structured error handling, and additional security safeguards.
- **Testing:** Expanded automated tests covering API endpoints, data transformations, malformed files, and edge cases.
- **Documentation:** Application screenshots, API usage examples, sample datasets, setup instructions, and deployment documentation.

## Current Limitations

- The current analysis focuses on basic missing-value and duplicate-row detection.
- The application does not yet modify or clean the original dataset.
- Undo, data transformation, and cleaned-file export functionality are not implemented.
- Production deployment and additional security hardening are still pending.

## Author

**Rahul Vashist**

[GitHub](https://github.com/Rahul-Vashistt)

---

TidyTable is an ongoing project, and its functionality will continue to evolve as additional data-analysis and data-cleaning capabilities are implemented.