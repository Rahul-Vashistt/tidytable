from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

import pandas as pd

app = FastAPI(title="TidyTable API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload CSV files only."
        )

    try:
        df = pd.read_csv(file.file)

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV has zero rows/data."
            )

        preview = df.head().astype(object).where(pd.notna(df), None).to_dict(orient="records")

        missing_values = {}
        duplicate_rows = {}

        for col in df.columns:
            missing_count: int = int(df[col].isna().sum())
            missing_percentage: float = round((missing_count / len(df)) * 100, 1)

            missing_values[col] = { 
                "missing_count": missing_count,
                "missing_percentage": missing_percentage
            }

        duplicate_count: int = int(df.duplicated().sum())
        duplicate_percentage: float = round((duplicate_count / len(df)) * 100, 1)

        duplicate_rows = {
            "duplicate_count": duplicate_count,
            "duplicate_percentage": duplicate_percentage
        }

        return {
            "filename": file.filename,
            "row_count": len(df),
            "column_names": df.columns.tolist(),
            "preview": preview,
            "missing_values": missing_values,
            "duplicate_rows": duplicate_rows
        }

    except pd.errors.EmptyDataError:
        raise HTTPException(
            status_code=400,
            detail="Uploaded CSV file is empty or has no header."
        )

    except (pd.errors.ParserError, UnicodeDecodeError):
        raise HTTPException(
            status_code=400,
            detail=f"Could not parse the uploaded CSV: {file.filename}"
        )

    finally:
        await file.close()