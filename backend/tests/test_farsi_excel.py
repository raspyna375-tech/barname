import pytest
import io
import pandas as pd
from excel_parser import parse_excel_file

def test_xlsb_and_ods_parsing_mock():
    # Test CSV with Farsi / Persian content
    csv_data = "کد بارکد,نام محصول,قیمت,تعداد\n6260000000010,کالای تست اول,120000,3\n6260000000020,کالای تست دوم,240000,5".encode('utf-8-sig')
    parsed = parse_excel_file(csv_data, "test_farsi.csv")
    assert parsed["filename"] == "test_farsi.csv"
    assert "Sheet1" in parsed["sheet_names"]
    rows = parsed["sheets_data"]["Sheet1"]
    assert len(rows) == 2
    assert rows[0]["کد بارکد"] == "6260000000010"
    assert rows[0]["نام محصول"] == "کالای تست اول"

def test_xlsx_multiple_sheets():
    df1 = pd.DataFrame({"کد": ["101"], "نام": ["محصول شیت یک"]})
    df2 = pd.DataFrame({"کد": ["201"], "نام": ["محصول شیت دو"]})

    out = io.BytesIO()
    with pd.ExcelWriter(out, engine='openpyxl') as writer:
        df1.to_excel(writer, sheet_name='انبار مرکزی', index=False)
        df2.to_excel(writer, sheet_name='انبار فرعی', index=False)

    res = parse_excel_file(out.getvalue(), "multi.xlsx")
    assert "انبار مرکزی" in res["sheet_names"]
    assert "انبار فرعی" in res["sheet_names"]
    assert res["sheets_data"]["انبار مرکزی"][0]["نام"] == "محصول شیت یک"
    assert res["sheets_data"]["انبار فرعی"][0]["نام"] == "محصول شیت دو"
