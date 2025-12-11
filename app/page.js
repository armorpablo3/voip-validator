"use client";
import React, { useState } from "react";
import * as XLSX from "xlsx";
import axios from "axios";
import { saveAs } from "file-saver";

export default function Home() {
  const [data, setData] = useState([]);
  const [validated, setValidated] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const json = XLSX.utils.sheet_to_json(ws);
      setData(json);
    };
    reader.readAsBinaryString(file);
  };

  const validateNumbers = async () => {
    if (!data.length) return alert("Upload a sheet first!");
    const numbers = data.map((row) => Object.values(row)[0]);

    const res = await axios.post("/api/validate", { numbers });
    setValidated(res.data);
  };

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(validated);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Results");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, "validated_numbers.xlsx");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-10">
      <h1 className="text-3xl font-bold mb-4">📞 VOIP Number Validator</h1>
      <input
        type="file"
        accept=".xlsx,.csv"
        onChange={handleFileUpload}
        className="mb-4"
      />
      <button
        onClick={validateNumbers}
        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 mb-4"
      >
        Validate Numbers
      </button>

      {validated.length > 0 && (
        <button
          onClick={downloadExcel}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 mb-4"
        >
          Download Results
        </button>
      )}

      <table className="w-full max-w-3xl bg-white rounded-lg shadow">
        <thead>
          <tr className="bg-gray-200">
            <th className="py-2">Number</th>
            <th className="py-2">Type</th>
          </tr>
        </thead>
        <tbody>
          {validated.map((r, i) => (
            <tr key={i} className="border-b text-center">
              <td className="py-2">{r.number}</td>
              <td className="py-2">{r.type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
