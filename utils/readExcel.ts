import * as XLSX from "xlsx";

export const readExcelWorkbook = async (filePath: string) => {
  const response = await fetch(filePath);
  const arrayBuffer = await response.arrayBuffer();

  const workbook = XLSX.read(arrayBuffer, { type: "array" });

  return workbook;
};