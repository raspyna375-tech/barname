import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import bwipjs from 'bwip-js';

export default function BarcodeGenerator({ value, type = 'CODE128', height = 40, showText = true, fontSize = 12, textMargin = 1 }) {
  const svgRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!value) return;

    const safeValue = String(value).trim();
    if (!safeValue) return;

    if (type === 'QR' || type === 'DATAMATRIX') {
      try {
        if (canvasRef.current) {
          bwipjs.toCanvas(canvasRef.current, {
            bcid: type === 'QR' ? 'qrcode' : 'datamatrix',
            text: safeValue,
            scale: 2,
            height: 15,
            width: 15,
            includetext: false,
          });
        }
      } catch (e) {
        console.warn('BWIP-JS render error:', e);
      }
    } else {
      try {
        if (svgRef.current) {
          JsBarcode(svgRef.current, safeValue, {
            format: type === 'AUTO' ? 'CODE128' : type,
            width: 1.8,
            height: height,
            displayValue: showText,
            fontSize: fontSize,
            textMargin: textMargin,
            margin: 2,
            font: 'Tahoma, Arial, sans-serif'
          });
        }
      } catch (e) {
        // Fallback to CODE128 if format invalid
        try {
          if (svgRef.current) {
            JsBarcode(svgRef.current, safeValue, {
              format: 'CODE128',
              width: 1.8,
              height: height,
              displayValue: showText,
              fontSize: fontSize,
              textMargin: textMargin,
              margin: 2
            });
          }
        } catch (err) {
          console.warn('JsBarcode fallback error:', err);
        }
      }
    }
  }, [value, type, height, showText, fontSize, textMargin]);

  if (!value) {
    return <div className="text-xs text-red-500 italic">بدون کد بارکد</div>;
  }

  if (type === 'QR' || type === 'DATAMATRIX') {
    return <canvas ref={canvasRef} className="max-w-full h-auto mx-auto my-1" />;
  }

  return (
    <div className="flex justify-center items-center w-full overflow-hidden">
      <svg ref={svgRef} className="max-w-full h-auto" />
    </div>
  );
}
