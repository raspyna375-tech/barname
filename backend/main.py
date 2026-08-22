from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from excel_parser import parse_excel_file

app = FastAPI(title="Barcode Label Generator API", version="1.0.0")

# Enable CORS for local dev / vite preview
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
INDEX_HTML = os.path.join(ROOT_DIR, "index.html")

@app.get("/")
async def serve_root_index():
    if os.path.exists(INDEX_HTML):
        return FileResponse(INDEX_HTML)
    raise HTTPException(status_code=404, detail="index.html not found")

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "Barcode Label Generator"}

@app.post("/api/parse-excel")
async def parse_excel(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    allowed_extensions = ('.xlsx', '.xls', '.xlsb', '.csv', '.ods')
    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(status_code=400, detail="فرمت فایل پشتیبانی نمی‌شود. لطفاً فایل xlsx, xls, xlsb, csv یا ods آپلود کنید.")

    try:
        content = await file.read()
        parsed_result = parse_excel_file(content, file.filename)
        return {
            "success": True,
            "filename": parsed_result["filename"],
            "sheet_names": parsed_result["sheet_names"],
            "sheet_headers": parsed_result["sheet_headers"],
            "sheets_data": parsed_result["sheets_data"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطا در پردازش فایل اکسل: {str(e)}")

# Serve frontend build static files if present
frontend_dist = os.path.join(ROOT_DIR, "frontend", "dist")
if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")

@app.get("/{catchall:path}")
async def serve_fallback(catchall: str):
    file_path = os.path.join(frontend_dist, catchall)
    if os.path.exists(frontend_dist) and os.path.isfile(file_path):
        return FileResponse(file_path)
    if os.path.exists(INDEX_HTML):
        return FileResponse(INDEX_HTML)
    raise HTTPException(status_code=404, detail="Page not found")
