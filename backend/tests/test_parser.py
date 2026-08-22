import pytest
import io
import pandas as pd
from excel_parser import parse_excel_file
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root_serves_html():
    response = client.get("/")
    assert response.status_code == 200
    assert "<!DOCTYPE html>" in response.text
    assert "نرم‌افزار جامع تولید بارکد و چاپ لیبل از اکسل" in response.text

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_parse_csv_file():
    csv_content = "Product,Barcode,Price,Qty\nکالای نمونه ۱,626000000001,150000,5\nکالای نمونه ۲,626000000002,250000,10".encode('utf-8')
    res = parse_excel_file(csv_content, "products.csv")
    assert res["filename"] == "products.csv"
    assert "Sheet1" in res["sheet_names"]
    headers = res["sheet_headers"]["Sheet1"]
    assert "Product" in headers and "Barcode" in headers
    data = res["sheets_data"]["Sheet1"]
    assert len(data) == 2
    assert data[0]["Barcode"] == "626000000001"

def test_parse_excel_xlsx():
    df = pd.DataFrame({
        "کد کالا": ["1001", "1002"],
        "نام محصول": ["تیشرت مردانه", "شلوار جین"],
        "قیمت": [350000, 600000]
    })
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, sheet_name='محصولات', index=False)

    excel_bytes = output.getvalue()
    res = parse_excel_file(excel_bytes, "test.xlsx")
    assert "محصولات" in res["sheet_names"]
    assert "کد کالا" in res["sheet_headers"]["محصولات"]
    rows = res["sheets_data"]["محصولات"]
    assert len(rows) == 2
    assert rows[0]["نام محصول"] == "تیشرت مردانه"

def test_api_parse_excel_endpoint():
    csv_content = "Code,Name,Price\n123,Test,500".encode('utf-8')
    response = client.post(
        "/api/parse-excel",
        files={"file": ("test.csv", csv_content, "text/csv")}
    )
    assert response.status_code == 200
    json_resp = response.json()
    assert json_resp["success"] is True
    assert json_resp["sheets_data"]["Sheet1"][0]["Name"] == "Test"
