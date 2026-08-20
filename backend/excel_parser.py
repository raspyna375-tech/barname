import io
import re
import pandas as pd
from typing import Dict, List, Any, Optional
import python_calamine as calamine

def sanitize_value(val: Any) -> Any:
    """Sanitize Excel cell value to avoid NaN / NaT / Infinity issues in JSON serialization."""
    if pd.isna(val) or val is None:
        return ""
    if isinstance(val, float):
        if val.is_integer():
            return int(val)
        return round(val, 4)
    return str(val).strip()

def parse_excel_file(file_content: bytes, filename: str) -> Dict[str, Any]:
    """
    Parses various Excel format files (.xlsx, .xls, .xlsb, .csv, .ods) with high precision.
    Detects sheet names, headers, table rows, and returns structured metadata + sheet content.
    """
    ext = filename.lower().split('.')[-1]
    sheets_data: Dict[str, List[Dict[str, Any]]] = {}
    sheet_headers: Dict[str, List[str]] = {}
    sheet_names: List[str] = []

    file_bytes = io.BytesIO(file_content)

    if ext == 'csv':
        try:
            df = pd.read_csv(file_bytes, encoding='utf-8')
        except UnicodeDecodeError:
            file_bytes.seek(0)
            df = pd.read_csv(file_bytes, encoding='utf-8-sig')
        except Exception:
            file_bytes.seek(0)
            df = pd.read_csv(file_bytes, encoding='latin1')

        sheet_name = "Sheet1"
        sheet_names = [sheet_name]
        df = df.dropna(how='all')
        headers = [str(c).strip() for c in df.columns]
        sheet_headers[sheet_name] = headers

        rows = []
        for index, row in df.iterrows():
            row_dict = {headers[i]: sanitize_value(row.iloc[i]) for i in range(len(headers))}
            rows.append(row_dict)
        sheets_data[sheet_name] = rows

    else:
        # Use pandas ExcelFile engine matching extension
        engine = None
        if ext == 'xlsx':
            engine = 'openpyxl'
        elif ext == 'xls':
            engine = 'xlrd'
        elif ext == 'xlsb':
            engine = 'pyxlsb'
        elif ext == 'ods':
            engine = 'calamine'

        try:
            excel_file = pd.ExcelFile(file_bytes, engine=engine) if engine else pd.ExcelFile(file_bytes)
            sheet_names = excel_file.sheet_names
        except Exception:
            # Fallback to python-calamine parser for any format
            file_bytes.seek(0)
            workbook = calamine.CalamineWorkbook.from_file_object(file_bytes)
            sheet_names = workbook.sheet_names
            excel_file = None

        for s_name in sheet_names:
            try:
                if excel_file:
                    df = pd.read_excel(excel_file, sheet_name=s_name, header=None)
                else:
                    file_bytes.seek(0)
                    workbook = calamine.CalamineWorkbook.from_file_object(file_bytes)
                    sheet = workbook.get_sheet_by_name(s_name)
                    df = pd.DataFrame(sheet.to_python())
            except Exception as e:
                continue

            if df.empty:
                sheet_headers[s_name] = []
                sheets_data[s_name] = []
                continue

            # Drop completely empty rows and columns
            df = df.dropna(how='all').dropna(how='all', axis=1)

            # Detect Header Row (first row with non-empty non-null strings or values)
            header_idx = 0
            for idx, row in df.iterrows():
                non_empty_cnt = row.dropna().count()
                if non_empty_cnt >= 1:
                    header_idx = idx
                    break

            raw_headers = list(df.loc[header_idx])
            headers = []
            seen_headers = {}
            for i, h in enumerate(raw_headers):
                h_str = str(h).strip() if pd.notna(h) else f"Column_{i+1}"
                if h_str in seen_headers:
                    seen_headers[h_str] += 1
                    h_str = f"{h_str}_{seen_headers[h_str]}"
                else:
                    seen_headers[h_str] = 1
                headers.append(h_str)

            data_df = df.iloc[header_idx + 1:].copy()
            data_df.columns = headers

            rows = []
            for _, row in data_df.iterrows():
                # Skip empty rows
                if row.dropna().empty:
                    continue
                row_dict = {}
                for col in headers:
                    row_dict[col] = sanitize_value(row[col])
                rows.append(row_dict)

            sheet_headers[s_name] = headers
            sheets_data[s_name] = rows

    return {
        "filename": filename,
        "sheet_names": sheet_names,
        "sheet_headers": sheet_headers,
        "sheets_data": sheets_data
    }
